import React, { useState } from "react";
import { jsPDF } from "jspdf";
import "./Invoice.css";
import "jspdf-autotable";
import signature from "./Images/signature.png";
import logo from "./Images/saLogo.png";
import { ToWords } from "to-words";
import { Plus, Trash2, Copy, Check } from "lucide-react";
import MobileTopBar from "../components/MobileTopBar";
import { GstSegmentedControl, TaxSummaryPanel } from "../components/DocSummary";

function InvoiceGenerator() {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [customerGST, setCustomerGST] = useState("");
  const [shippedName, setShippedName] = useState("");
  const [shippedMobile, setShippedMobile] = useState("");
  const [shippedAddress, setShippedAddress] = useState("");
  const [sameAsBilled, setSameAsBilled] = useState(false);

  const getCurrentDate = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const [invoiceDate, setInvoiceDate] = useState(getCurrentDate());
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceNumberError, setInvoiceNumberError] = useState("");
  const [gstType, setGstType] = useState("noGst");
  const [ewayBill, setewayBill] = useState("");
  const [vehicleNo, setVehicleNo] = useState("");

  const [items, setItems] = useState([
    { description: "", hsn: "", unit: "", quantity: 1, rate: "", amount: 0 },
  ]);

  const handleBilledChange = (field, value) => {
    if (field === "name") {
      setName(value);
      if (sameAsBilled) setShippedName(value);
    } else if (field === "mobile") {
      setMobile(value);
      if (sameAsBilled) setShippedMobile(value);
    } else if (field === "address") {
      setAddress(value);
      if (sameAsBilled) setShippedAddress(value);
    }
  };

  const toggleSameAsBilled = () => {
    const next = !sameAsBilled;
    setSameAsBilled(next);
    if (next) {
      setShippedName(name);
      setShippedMobile(mobile);
      setShippedAddress(address);
    }
  };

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
    doc.setTextColor(237, 104, 2);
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
    doc.text(`Tax Invoice`, 98, 48);

    doc.setFontSize(10);
    doc.setFont("helvetica", "none");
    doc.setTextColor(0, 0, 0);
    doc.text("Invoice Number: ", 14, 56);
    doc.setTextColor(255, 0, 0);
    doc.text(invoiceNumber, doc.getTextWidth("Invoice Number: ") + 14, 56);
    doc.setTextColor(0, 0, 0);
    const formatDate = (date) => {
      const [year, month, day] = date.split("-");
      return `${day}/${month}/${year}`;
    };

    doc.text(`Invoice Date: ${formatDate(invoiceDate)}`, 14, 62);
    doc.text(`State : Karnataka , State Code : 29`, 14, 68);
    doc.text(`E-Way Bill No: ${ewayBill}`, 130, 56);
    doc.text(`Vehicle No: ${vehicleNo.toLocaleUpperCase()}`, 130, 62);
    doc.line(14, 70, 200, 70);
    doc.text(`Details of Consignee (Billed To)`, 15, 75);
    doc.text(`Details of Consignee (Shipped To)`, 115, 75);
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

    doc.text(`Name: ${shippedName}`, 114, 83);
    doc.text(`Mobile: ${shippedMobile}`, 114, 88);
    const wrappedAddressShip = doc.splitTextToSize(
      `Address: ${shippedAddress}`,
      maxLineWidth
    );
    doc.text(wrappedAddressShip, 114, 93);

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
        fillColor: [237, 104, 2],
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
    doc.setFont("helvetica", "bold");
    doc.text("Bank Account Details:", 14, doc.lastAutoTable.finalY + 48);
    doc.setFont("helvetica", "none");
    doc.text("Kotak Mahindra Bank", 14, doc.lastAutoTable.finalY + 54);
    doc.text("A/C No: 8073761599", 14, doc.lastAutoTable.finalY + 58);
    doc.text("IFSC  : KKBK0008057", 14, doc.lastAutoTable.finalY + 62);
    doc.text("Branch: BOMMANAHALLI", 14, doc.lastAutoTable.finalY + 66);

    doc.setTextColor(50, 86, 168);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("For Steel Art", 96, doc.lastAutoTable.finalY + 48);
    doc.addImage(signature, "PNG", 92, doc.lastAutoTable.finalY + 50, 40, 20);
    doc.setFont("helvetica", "none");

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.text("Receiver's Signature", 155, doc.lastAutoTable.finalY + 66);

    doc.save(`SaInvoice-${invoiceNumber}.pdf`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    generatePDF();
  };

  const subTotal = calculateTotal();

  return (
    <div className="doc-page theme-sa">
      <MobileTopBar
        title="Tax Invoice"
        company="Steel Art"
        backTo="/SaHome"
        switchTo="/MiInvoice"
        switchLabel="Misba"
      />

      <main className="invoice-container">
        <form onSubmit={handleSubmit}>
          <div className="doc-layout">
            <div className="doc-main-col">
              {/* Document Metadata */}
              <section className="form-section">
                <div className="form-section-header">
                  <h2 className="form-section-title">Invoice Details</h2>
                  <span className="form-section-meta">Karnataka · Code 29</span>
                </div>

                <div className="field-grid-2">
                  <div className="field">
                    <label className="field-label" htmlFor="sa-inv-num">
                      Invoice Number<span className="field-required">*</span>
                    </label>
                    <input
                      id="sa-inv-num"
                      type="text"
                      inputMode="numeric"
                      className="input-mono"
                      value={invoiceNumber}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (/^\d*$/.test(value)) {
                          setInvoiceNumber(value);
                          setInvoiceNumberError("");
                        } else {
                          setInvoiceNumberError("Invoice number must be numeric");
                        }
                      }}
                      placeholder="e.g. 1042"
                      required
                    />
                    {invoiceNumberError && (
                      <span className="field-error">{invoiceNumberError}</span>
                    )}
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="sa-inv-date">
                      Invoice Date<span className="field-required">*</span>
                    </label>
                    <input
                      id="sa-inv-date"
                      type="date"
                      value={invoiceDate}
                      onChange={(e) => setInvoiceDate(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </section>

              {/* Billed To */}
              <section className="form-section">
                <div className="form-section-header">
                  <h2 className="form-section-title">Billed To</h2>
                  <span className="form-section-meta">Consignee</span>
                </div>

                <div className="field-stack">
                  <div className="field">
                    <label className="field-label" htmlFor="sa-billed-name">
                      Customer Name<span className="field-required">*</span>
                    </label>
                    <input
                      id="sa-billed-name"
                      type="text"
                      value={name}
                      onChange={(e) => handleBilledChange("name", e.target.value)}
                      placeholder="Enter customer or company name"
                      required
                    />
                  </div>

                  <div className="field-grid-2">
                    <div className="field">
                      <label className="field-label" htmlFor="sa-billed-mobile">
                        Mobile Number
                      </label>
                      <input
                        id="sa-billed-mobile"
                        type="tel"
                        inputMode="tel"
                        value={mobile}
                        onChange={(e) =>
                          handleBilledChange("mobile", e.target.value)
                        }
                        placeholder="10-digit mobile"
                      />
                    </div>

                    <div className="field">
                      <label className="field-label" htmlFor="sa-billed-gst">
                        Customer GSTIN
                      </label>
                      <input
                        id="sa-billed-gst"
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
                    <label className="field-label" htmlFor="sa-billed-address">
                      Billing Address
                    </label>
                    <input
                      id="sa-billed-address"
                      type="text"
                      value={address}
                      onChange={(e) =>
                        handleBilledChange("address", e.target.value)
                      }
                      placeholder="Street, area, city"
                    />
                  </div>
                </div>
              </section>

              {/* Shipped To */}
              <section className="form-section">
                <div className="form-section-header">
                  <h2 className="form-section-title">Shipped To</h2>
                  <button
                    type="button"
                    className={`inline-toggle-btn ${sameAsBilled ? "is-active" : ""}`}
                    onClick={toggleSameAsBilled}
                  >
                    {sameAsBilled ? <Check size={14} /> : <Copy size={14} />}
                    <span>Same as Billed To</span>
                  </button>
                </div>

                <div className="field-stack">
                  <div className="field-grid-2">
                    <div className="field">
                      <label className="field-label" htmlFor="sa-ship-name">
                        Recipient Name
                      </label>
                      <input
                        id="sa-ship-name"
                        type="text"
                        value={shippedName}
                        onChange={(e) => {
                          setSameAsBilled(false);
                          setShippedName(e.target.value);
                        }}
                        placeholder="Recipient name"
                      />
                    </div>

                    <div className="field">
                      <label className="field-label" htmlFor="sa-ship-mobile">
                        Mobile Number
                      </label>
                      <input
                        id="sa-ship-mobile"
                        type="tel"
                        inputMode="tel"
                        value={shippedMobile}
                        onChange={(e) => {
                          setSameAsBilled(false);
                          setShippedMobile(e.target.value);
                        }}
                        placeholder="Contact number"
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="sa-ship-address">
                      Delivery Address
                    </label>
                    <input
                      id="sa-ship-address"
                      type="text"
                      value={shippedAddress}
                      onChange={(e) => {
                        setSameAsBilled(false);
                        setShippedAddress(e.target.value);
                      }}
                      placeholder="Site or delivery address"
                    />
                  </div>
                </div>
              </section>

              {/* Dispatch & Tax */}
              <section className="form-section">
                <div className="form-section-header">
                  <h2 className="form-section-title">Dispatch & Tax</h2>
                  <span className="form-section-meta">Optional</span>
                </div>

                <div className="field-stack">
                  <div className="field-grid-2">
                    <div className="field">
                      <label className="field-label" htmlFor="sa-eway">
                        E-Way Bill No.
                      </label>
                      <input
                        id="sa-eway"
                        type="text"
                        className="input-mono"
                        value={ewayBill}
                        onChange={(e) => setewayBill(e.target.value)}
                        placeholder="Optional"
                      />
                    </div>

                    <div className="field">
                      <label className="field-label" htmlFor="sa-vehicle">
                        Vehicle No.
                      </label>
                      <input
                        id="sa-vehicle"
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

              {/* Line Items */}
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
                          htmlFor={`sa-inv-desc-${index}`}
                        >
                          Description
                        </label>
                        <input
                          id={`sa-inv-desc-${index}`}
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
                            htmlFor={`sa-inv-hsn-${index}`}
                          >
                            HSN Code
                          </label>
                          <input
                            id={`sa-inv-hsn-${index}`}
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
                            htmlFor={`sa-inv-unit-${index}`}
                          >
                            Unit
                          </label>
                          <input
                            id={`sa-inv-unit-${index}`}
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
                            htmlFor={`sa-inv-rate-${index}`}
                          >
                            Rate (₹)
                          </label>
                          <input
                            id={`sa-inv-rate-${index}`}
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
                            htmlFor={`sa-inv-qty-${index}`}
                          >
                            Quantity
                          </label>
                          <input
                            id={`sa-inv-qty-${index}`}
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
                submitLabel="Generate Invoice"
                itemCount={items.length}
              />
            </aside>
          </div>
        </form>
      </main>
    </div>
  );
}

export default InvoiceGenerator;
