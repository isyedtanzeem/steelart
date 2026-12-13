import React, { useState } from "react";
import { jsPDF } from "jspdf";
import "./Invoice.css";
import "jspdf-autotable";
import signature from "./Images/signature.png";
import logo from "./Images/saLogo.png";
import { ToWords } from "to-words";
import { Plus, Trash2 } from "lucide-react";
import MobileTopBar from "../components/MobileTopBar";
import { GstSegmentedControl, TaxSummaryPanel } from "../components/DocSummary";

function ProformaGenerator() {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [customerGST, setCustomerGST] = useState("");

  const getCurrentDate = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const [invoiceDate, setInvoiceDate] = useState(getCurrentDate());
  const [proformaNumber, setProformaNumber] = useState("");
  const [invoiceNumberError, setInvoiceNumberError] = useState("");
  const [gstType, setGstType] = useState("noGst");
  const [ewayBill, setewayBill] = useState("");
  const [vehicleNo, setVehicleNo] = useState("");

  const [items, setItems] = useState([
    { description: "", hsn: "", unit: "", quantity: 1, rate: "", amount: 0 },
  ]);

  const handleInputChange = (index, e) => {
    const values = [...items];
    values[index][e.target.name] = e.target.value;

    if (e.target.name === "quantity" || e.target.name === "rate") {
      const qty = parseFloat(values[index].quantity) || 0;
      const rate = parseFloat(values[index].rate) || 0;
      values[index].amount = Number((qty * rate).toFixed(2));
    }

    setItems(values);
  };

  const addItem = () => {
    if (items.length < 15) {
      setItems([
        ...items,
        { description: "", hsn: "", unit: "", quantity: 1, rate: "", amount: 0 },
      ]);
    }
  };

  const removeItem = (index) => {
    if (items.length === 1) return;
    const values = [...items];
    values.splice(index, 1);
    setItems(values);
  };

  const calculateTotal = () => {
    return items.reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
  };

  const generatePDF = () => {
    const doc = new jsPDF();

    doc.addImage(logo, "PNG", 14, 12, 30, 30);

    doc.setFontSize(40);
    doc.setTextColor(0, 73, 182);
    doc.setFont("helvetica", "bold");
    doc.text("STEEL ART", 64, 28);
    doc.setTextColor(0, 0, 0);
    doc.setFont("calibri", "none");

    doc.setFontSize(9);
    doc.text(
      "Ground Floor, 240/2, Amalodbhava Nagara, Begur Main Road, Bengaluru - 560068",
      54,
      34
    );
    doc.text("GST No: 29AALPZ8892L1Z8", 64, 40);
    doc.text("Mobile: +91 9900 693 336", 122, 40);
    doc.line(14, 50, 200, 50);

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(`Proforma`, 88, 48);

    doc.setFontSize(10);
    doc.setFont("helvetica", "none");
    doc.setTextColor(0, 0, 0);
    doc.text("Proforma Number: ", 14, 56);
    doc.setTextColor(255, 0, 0);
    doc.text(proformaNumber, doc.getTextWidth("Proforma Number: ") + 14, 56);
    doc.setTextColor(0, 0, 0);
    const formatDate = (date) => {
      const [year, month, day] = date.split("-");
      return `${day}/${month}/${year}`;
    };

    doc.text(`Date: ${formatDate(invoiceDate)}`, 14, 62);
    doc.text(`State : Karnataka , State Code : 29`, 14, 68);
    doc.text(`E-Way Bill No: ${ewayBill}`, 130, 56);
    doc.text(`Vehicle No: ${vehicleNo.toLocaleUpperCase()}`, 130, 62);
    doc.line(14, 70, 200, 70);
    doc.text(`Details of Consignee (Delivered To)`, 15, 75);

    doc.line(14, 78, 200, 78);

    doc.text(`Name: ${name}`, 14, 83);
    doc.text(`Mobile: ${mobile}`, 14, 88);
    const maxLineWidth = 98;
    const wrappedAddress = doc.splitTextToSize(
      `Address: ${address}`,
      maxLineWidth
    );
    doc.text(wrappedAddress, 14, 93);
    doc.text(`GST No: ${customerGST.toLocaleUpperCase()}`, 14, 102);

    const headers = [
      ["No", "Description", "HSN", "Rate", "Unit", "Qty", "Amount"],
    ];
    const data = items.map((item, index) => [
      index + 1,
      item.description,
      item.hsn,
      item.rate || 0,
      item.unit,
      item.quantity,
      item.amount,
    ]);

    const fixedRows = 15;
    while (data.length < fixedRows) {
      data.push(["", "", "", "", "", ""]);
    }

    doc.autoTable({
      head: headers,
      body: data.slice(0, fixedRows),
      startY: 106,
      theme: "grid",
      headStyles: {
        fillColor: [0, 73, 182],
        textColor: [255, 255, 255],
        fontSize: 9,
      },
      bodyStyles: {
        fontSize: 9,
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245],
      },
      columnStyles: {
        3: { halign: "right" },
        5: { halign: "center" },
        2: { halign: "center" },
        4: { halign: "center" },
        6: { halign: "right" },
      },
    });

    const toWords = new ToWords({
      localeCode: "en-IN",
      converterOptions: {
        currency: true,
        ignoreDecimal: false,
        ignoreZeroCurrency: false,
        doNotAddOnly: false,
        currencyOptions: {
          name: "Rupee",
          plural: "Rupees",
          symbol: "₹",
          fractionalUnit: {
            name: "Paisa",
            plural: "Paise",
            symbol: "",
          },
        },
      },
    });

    const totalAmount = calculateTotal();
    let gstAmount = 0;
    let cgstAmount = 0;
    let sgstAmount = 0;
    let igstAmount = 0;
    let subTotal = totalAmount;
    if (gstType === "cgstSgst") {
      cgstAmount = totalAmount * 0.09;
      sgstAmount = totalAmount * 0.09;
      gstAmount = cgstAmount + sgstAmount;
    } else if (gstType === "igst") {
      igstAmount = totalAmount * 0.18;
      gstAmount = igstAmount;
    }

    const finalAmount = totalAmount + gstAmount;
    const roundedFinalAmount = Math.round(finalAmount);
    const roundOffAmount = roundedFinalAmount - finalAmount;

    doc.text(
      `Subtotal: ${subTotal.toFixed(2)}`,
      195,
      doc.lastAutoTable.finalY + 6,
      "right"
    );
    if (cgstAmount > 0 && sgstAmount > 0) {
      doc.text(
        `CGST: ${cgstAmount.toFixed(2)}`,
        195,
        doc.lastAutoTable.finalY + 12,
        "right"
      );
      doc.text(
        `SGST: ${sgstAmount.toFixed(2)}`,
        195,
        doc.lastAutoTable.finalY + 16,
        "right"
      );
    } else if (igstAmount > 0) {
      doc.text(
        `IGST: ${igstAmount.toFixed(2)}`,
        195,
        doc.lastAutoTable.finalY + 12,
        "right"
      );
    }
    doc.text(
      `GST Amount: ${gstAmount.toFixed(2)}`,
      195,
      doc.lastAutoTable.finalY + 20,
      "right"
    );
    doc.text(
      `Rounding Off: ${roundOffAmount.toFixed(2)}`,
      195,
      doc.lastAutoTable.finalY + 25,
      "right"
    );
    doc.text(
      `Total Amount: ${roundedFinalAmount.toFixed(2)}`,
      195,
      doc.lastAutoTable.finalY + 32,
      "right"
    );

    doc.line(
      14,
      doc.lastAutoTable.finalY + 28,
      200,
      doc.lastAutoTable.finalY + 28
    );
    doc.line(
      14,
      doc.lastAutoTable.finalY + 35,
      200,
      doc.lastAutoTable.finalY + 35
    );

    let inWords = toWords.convert(finalAmount, { currency: true });

    doc.text(`In Words: ${inWords}`, 14, doc.lastAutoTable.finalY + 40);
    doc.line(
      14,
      doc.lastAutoTable.finalY + 42,
      200,
      doc.lastAutoTable.finalY + 42
    );

    doc.setTextColor(0, 73, 182);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("For Steel Art", 22, doc.lastAutoTable.finalY + 48);
    doc.addImage(signature, "PNG", 20, doc.lastAutoTable.finalY + 50, 40, 20);
    doc.setFont("helvetica", "none");
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.text("Receiver's Signature", 155, doc.lastAutoTable.finalY + 66);

    doc.save(`SaProforma-${proformaNumber}.pdf`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    generatePDF();
  };

  const subTotal = calculateTotal();

  return (
    <div className="doc-page theme-sa">
      <MobileTopBar
        title="Proforma Invoice"
        company="Steel Art"
        backTo="/SaHome"
        switchTo="/MiProforma"
        switchLabel="Misba"
      />

      <main className="invoice-container">
        <form onSubmit={handleSubmit}>
          <div className="doc-layout">
            <div className="doc-main-col">
              <section className="form-section">
                <div className="form-section-header">
                  <h2 className="form-section-title">Proforma Details</h2>
                  <span className="form-section-meta">Karnataka · Code 29</span>
                </div>

                <div className="field-grid-2">
                  <div className="field">
                    <label className="field-label" htmlFor="sa-pf-num">
                      Proforma Number<span className="field-required">*</span>
                    </label>
                    <input
                      id="sa-pf-num"
                      type="text"
                      inputMode="numeric"
                      className="input-mono"
                      value={proformaNumber}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (/^\d*$/.test(value)) {
                          setProformaNumber(value);
                          setInvoiceNumberError("");
                        } else {
                          setInvoiceNumberError("Proforma number must be numeric");
                        }
                      }}
                      placeholder="e.g. 205"
                      required
                    />
                    {invoiceNumberError && (
                      <span className="field-error">{invoiceNumberError}</span>
                    )}
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="sa-pf-date">
                      Date<span className="field-required">*</span>
                    </label>
                    <input
                      id="sa-pf-date"
                      type="date"
                      value={invoiceDate}
                      onChange={(e) => setInvoiceDate(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </section>

              <section className="form-section">
                <div className="form-section-header">
                  <h2 className="form-section-title">Customer Details</h2>
                  <span className="form-section-meta">Consignee</span>
                </div>

                <div className="field-stack">
                  <div className="field">
                    <label className="field-label" htmlFor="sa-pf-name">
                      Customer Name<span className="field-required">*</span>
                    </label>
                    <input
                      id="sa-pf-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter customer or company name"
                      required
                    />
                  </div>

                  <div className="field-grid-2">
                    <div className="field">
                      <label className="field-label" htmlFor="sa-pf-mobile">
                        Mobile Number
                      </label>
                      <input
                        id="sa-pf-mobile"
                        type="tel"
                        inputMode="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="10-digit mobile"
                      />
                    </div>

                    <div className="field">
                      <label className="field-label" htmlFor="sa-pf-gst">
                        Customer GSTIN
                      </label>
                      <input
                        id="sa-pf-gst"
                        type="text"
                        className="input-mono"
                        value={customerGST}
                        onChange={(e) => {
                          const value = e.target.value.toUpperCase();
                          if (value === "" || value.length <= 15) {
                            setCustomerGST(value);
                          }
                        }}
                        placeholder="15-character GSTIN"
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="sa-pf-address">
                      Address
                    </label>
                    <input
                      id="sa-pf-address"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Street, area, city"
                    />
                  </div>
                </div>
              </section>

              <section className="form-section">
                <div className="form-section-header">
                  <h2 className="form-section-title">Dispatch & Tax</h2>
                  <span className="form-section-meta">Optional</span>
                </div>

                <div className="field-stack">
                  <div className="field-grid-2">
                    <div className="field">
                      <label className="field-label" htmlFor="sa-pf-eway">
                        E-Way Bill No.
                      </label>
                      <input
                        id="sa-pf-eway"
                        type="text"
                        className="input-mono"
                        value={ewayBill}
                        onChange={(e) => setewayBill(e.target.value)}
                        placeholder="Optional"
                      />
                    </div>

                    <div className="field">
                      <label className="field-label" htmlFor="sa-pf-vehicle">
                        Vehicle No.
                      </label>
                      <input
                        id="sa-pf-vehicle"
                        type="text"
                        className="input-mono"
                        value={vehicleNo}
                        onChange={(e) => setVehicleNo(e.target.value.toUpperCase())}
                        placeholder="e.g. KA01AB1234"
                      />
                    </div>
                  </div>

                  <div className="field">
                    <span className="field-label">GST Mode</span>
                    <GstSegmentedControl value={gstType} onChange={setGstType} />
                  </div>
                </div>
              </section>

              <section className="form-section">
                <div className="form-section-header">
                  <h2 className="form-section-title">Line Items</h2>
                  <span className="form-section-meta tabular-nums">
                    {items.length} / 15
                  </span>
                </div>

                <div className="items-list">
                  {items.map((item, index) => (
                    <div className="item-block" key={index}>
                      <div className="item-block-header">
                        <span className="item-index">Item {index + 1}</span>
                        <div className="item-amount-preview">
                          <span className="item-amount-value">
                            ₹{(Number(item.amount) || 0).toLocaleString("en-IN", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                          {items.length > 1 && (
                            <button
                              className="item-remove-btn"
                              type="button"
                              onClick={() => removeItem(index)}
                              aria-label={`Remove item ${index + 1}`}
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="field">
                        <label
                          className="field-label"
                          htmlFor={`sa-pf-desc-${index}`}
                        >
                          Description
                        </label>
                        <input
                          id={`sa-pf-desc-${index}`}
                          type="text"
                          name="description"
                          value={item.description}
                          onChange={(e) => handleInputChange(index, e)}
                          placeholder="Item name or specification"
                        />
                      </div>

                      <div className="field-grid-2">
                        <div className="field">
                          <label
                            className="field-label"
                            htmlFor={`sa-pf-hsn-${index}`}
                          >
                            HSN Code
                          </label>
                          <input
                            id={`sa-pf-hsn-${index}`}
                            type="text"
                            inputMode="numeric"
                            className="input-mono"
                            name="hsn"
                            value={item.hsn || ""}
                            onChange={(e) => handleInputChange(index, e)}
                            placeholder="e.g. 7308"
                          />
                        </div>

                        <div className="field">
                          <label
                            className="field-label"
                            htmlFor={`sa-pf-unit-${index}`}
                          >
                            Unit
                          </label>
                          <input
                            id={`sa-pf-unit-${index}`}
                            type="text"
                            name="unit"
                            value={item.unit || ""}
                            onChange={(e) => handleInputChange(index, e)}
                            placeholder="mtr, kg, nos"
                          />
                        </div>
                      </div>

                      <div className="field-grid-2">
                        <div className="field">
                          <label
                            className="field-label"
                            htmlFor={`sa-pf-rate-${index}`}
                          >
                            Rate (₹)
                          </label>
                          <input
                            id={`sa-pf-rate-${index}`}
                            type="number"
                            inputMode="decimal"
                            className="input-mono"
                            name="rate"
                            value={item.rate}
                            onChange={(e) => handleInputChange(index, e)}
                            placeholder="0.00"
                            min="0"
                            step="any"
                          />
                        </div>

                        <div className="field">
                          <label
                            className="field-label"
                            htmlFor={`sa-pf-qty-${index}`}
                          >
                            Quantity
                          </label>
                          <input
                            id={`sa-pf-qty-${index}`}
                            type="number"
                            inputMode="decimal"
                            className="input-mono"
                            name="quantity"
                            value={item.quantity}
                            onChange={(e) => handleInputChange(index, e)}
                            min="0"
                            step="any"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  className="add-item-btn"
                  type="button"
                  onClick={addItem}
                  disabled={items.length >= 15}
                >
                  <Plus size={18} strokeWidth={2.2} />
                  <span>
                    {items.length >= 15 ? "Maximum 15 items reached" : "Add Item"}
                  </span>
                </button>
              </section>
            </div>

            <aside className="doc-side-col">
              <TaxSummaryPanel
                subTotal={subTotal}
                gstType={gstType}
                submitLabel="Generate Proforma"
                itemCount={items.length}
              />
            </aside>
          </div>
        </form>
      </main>
    </div>
  );
}

export default ProformaGenerator;
