import React, { useState } from "react";
import { jsPDF } from "jspdf";
import "./Invoice.css";
import "jspdf-autotable";
import signature from "./Images/MIsignature.png";
import { ToWords } from "to-words";
import { Plus, Trash2 } from "lucide-react";
import MobileTopBar from "../components/MobileTopBar";
import { QuoteSummaryPanel } from "../components/DocSummary";

function QuotationGenerator() {
  const [name, setName] = useState("");
  const [attendName, setAttendName] = useState("");
  const [quotainName, setQuotainName] = useState("");
  const [note, setNote] = useState("");
  const [address, setAddress] = useState("");
  const [fabricationExpenseAmount, setFabricationExpenseAmount] = useState("");
  const [project, setProject] = useState("");
  const [measurement, setMeasurement] = useState("");
  const [sfAmount, setSfAmount] = useState("");
  const [wastageAmount, setWastageAmount] = useState("");
  const [netProfitAmount, setNetProfitAmount] = useState("");
  const [transportChargesAmount, setTransportChargesAmount] = useState("");

  const [fabricationChargesUnit, setFabricationChargesUnit] = useState("");
  const [fabricationChargesQuantity, setFabricationChargesQuantity] =
    useState("");
  const [fabricationChargesRate, setFabricationChargesRate] = useState("");

  const [invoiceDate, setInvoiceDate] = useState(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  });

  const [items, setItems] = useState([
    {
      description: "",
      quantity: 1,
      wpm: "",
      totalKg: 0,
      rate: "",
      amount: 0,
      unit: "",
    },
  ]);

  const handleInputChange = (index, e) => {
    const values = [...items];
    values[index][e.target.name] = e.target.value;

    const quantity = parseFloat(values[index].quantity) || 0;
    const wpm = parseFloat(values[index].wpm) || 0;
    const rate = parseFloat(values[index].rate) || 0;

    if (wpm > 0) {
      values[index].totalKg = Number((quantity * wpm).toFixed(2));
      values[index].amount = Number((values[index].totalKg * rate).toFixed(2));
    } else {
      values[index].totalKg = 0;
      values[index].amount = Number((quantity * rate).toFixed(2));
    }

    setItems(values);
  };

  const addItem = () => {
    if (items.length < 15) {
      setItems([
        ...items,
        {
          description: "",
          quantity: 1,
          wpm: "",
          totalKg: 0,
          rate: "",
          amount: 0,
          unit: "",
        },
      ]);
    }
  };

  const removeItem = (index) => {
    if (items.length === 1) return;
    const values = [...items];
    values.splice(index, 1);
    setItems(values);
  };

  const fabricationChargesAmount = Number(
    (
      (parseFloat(fabricationChargesQuantity) || 0) *
      (parseFloat(fabricationChargesRate) || 0)
    ).toFixed(2)
  );

  const itemsTotal = items.reduce((acc, item) => acc + (item.amount || 0), 0);

  const extraChargesTotal =
    (parseFloat(fabricationExpenseAmount) || 0) +
    (parseFloat(wastageAmount) || 0) +
    (parseFloat(fabricationChargesAmount) || 0) +
    (parseFloat(netProfitAmount) || 0) +
    (parseFloat(transportChargesAmount) || 0);

  const calculateTotal = () => itemsTotal + extraChargesTotal;

  const calculateKg = () => {
    return items.reduce((acc, item) => acc + (item.totalKg || 0), 0);
  };

  const generatePDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(40);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 102);
    doc.text("MISBA ENTERPRISES", 32, 28);
    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "none");
    doc.setFontSize(9);
    doc.text(
      "Ground Floor, No. 6/17/9, Muneer mandir !2th Cross,Kaveri nagar,Hongasandra Bommanahalli, Bengaluru",
      38,
      34
    );
    doc.text("GST No: 29AALPZ8892L2Z7", 64, 40);
    doc.text("Mobile: +91 8073 761 599", 122, 40);
    doc.line(14, 50, 200, 50);

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(`Quotation`, 94, 48);

    doc.setFontSize(10);
    doc.text(`Date: ${invoiceDate.split("-").reverse().join("-")}`, 14, 58);
    doc.text(`Ref: ${name}`, 14, 63);
    doc.text(`${address}`, 20, 68);
    doc.text(`Project: ${project}`, 20, 78);
    doc.text(`Kind Attn Mr: ${attendName}`, 20, 73);
    doc.text(`Quotation: ${quotainName}`, 20, 83);
    doc.text(
      `Dear Sir, with reference to the above subject, we are pleased to quote our rates as follows:`,
      20,
      90
    );
    const totalAmount = calculateTotal();
    const totalKg = calculateKg();

    const headers = [
      [
        "No",
        "Description",
        "Weight",
        "Unit",
        "Qty",
        "Total Kg",
        "Rate",
        "Amount",
      ],
    ];
    const footer = [
      [
        "",
        "",
        "",
        "",
        "",
        `${totalKg.toFixed(2)}`,
        "",
        `${totalAmount.toFixed(2)}`,
      ],
    ];

    const dynamicRows = items.map((item, index) => [
      index + 1,
      item.description,
      item.wpm || "",
      item.unit || "",
      item.quantity || "",
      item.totalKg ? item.totalKg.toFixed(2) : "",
      item.rate || "",
      item.amount ? item.amount.toFixed(2) : "",
    ]);

    const startIndexForFixedRows = dynamicRows.length + 1;

    const fixedRows = [
      [
        `${startIndexForFixedRows}`,
        "Fabrication Expense",
        "",
        "",
        "",
        "",
        "",
        fabricationExpenseAmount
          ? parseFloat(fabricationExpenseAmount).toFixed(2)
          : "",
      ],
      [
        `${startIndexForFixedRows + 1}`,
        "Wastage",
        "",
        "",
        "",
        "",
        "",
        wastageAmount ? parseFloat(wastageAmount).toFixed(2) : "",
      ],
      [
        `${startIndexForFixedRows + 2}`,
        "Fabrication Charges",
        "",
        fabricationChargesUnit || "",
        fabricationChargesQuantity || "",
        "",
        fabricationChargesRate
          ? parseFloat(fabricationChargesRate).toFixed(2)
          : "",
        fabricationChargesAmount
          ? parseFloat(fabricationChargesAmount).toFixed(2)
          : "",
      ],
      [
        `${startIndexForFixedRows + 3}`,
        "Net Profit",
        "",
        "",
        "",
        "",
        "",
        netProfitAmount ? parseFloat(netProfitAmount).toFixed(2) : "",
      ],
      [
        `${startIndexForFixedRows + 4}`,
        "Transport Charges",
        "",
        "",
        "",
        "",
        "",
        transportChargesAmount
          ? parseFloat(transportChargesAmount).toFixed(2)
          : "",
      ],
    ];

    let data = [...dynamicRows, ...fixedRows];

    const minRows = 15;
    while (data.length < minRows) {
      data.push(["", "", "", "", "", "", "", ""]);
    }

    doc.autoTable({
      head: headers,
      body: data,
      foot: footer,
      startY: 94,
      theme: "grid",
      headStyles: {
        fillColor: [0, 0, 102],
        textColor: [255, 255, 255],
        fontSize: 9,
        halign: "center",
      },
      footStyles: {
        fillColor: [255, 255, 255],
        textColor: [0, 0, 0],
        fontSize: 9,
        halign: "right",
      },
      bodyStyles: { fontSize: 9 },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      columnStyles: {
        2: { halign: "center" },
        3: { halign: "center" },
        4: { halign: "center" },
        5: { halign: "right" },
        6: { halign: "right" },
        7: { halign: "right" },
      },
    });

    const toWords = new ToWords({
      localeCode: "en-IN",
      converterOptions: {
        currency: true,
        fractionalUnit: { name: "Paisa", plural: "Paise" },
      },
    });
    const inWords = toWords.convert(totalAmount);
    doc.text(`${measurement}`, 14, doc.lastAutoTable.finalY + -2);
    doc.text(`${sfAmount}`, 14, doc.lastAutoTable.finalY + 3);
    doc.text(`In Words: ${inWords}`, 14, doc.lastAutoTable.finalY + 12);

    doc.line(
      14,
      doc.lastAutoTable.finalY + 14,
      200,
      doc.lastAutoTable.finalY + 14
    );
    doc.text(
      `Note: Any Taxes,other's will be extra.`,
      14,
      doc.lastAutoTable.finalY + 22
    );
    doc.text(`${note}`, 24, doc.lastAutoTable.finalY + 26);

    doc.setFontSize(13);
    doc.text("For Misba Enterprises", 140, doc.lastAutoTable.finalY + 22);
    doc.addImage(signature, "PNG", 145, doc.lastAutoTable.finalY + 24, 40, 20);

    doc.save(`Quote-${name}.pdf`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    generatePDF();
  };

  const totalKg = calculateKg();
  const grandTotal = calculateTotal();

  return (
    <div className="doc-page theme-mi">
      <MobileTopBar
        title="Quotation"
        company="Misba Enterprises"
        backTo="/MiHome"
        switchTo="/SaQuote"
        switchLabel="Steel Art"
      />

      <main className="invoice-container">
        <form onSubmit={handleSubmit}>
          <div className="doc-layout">
            <div className="doc-main-col">
              <section className="form-section">
                <div className="form-section-header">
                  <h2 className="form-section-title">Quotation To</h2>
                  <span className="form-section-meta tabular-nums">
                    {invoiceDate.split("-").reverse().join("/")}
                  </span>
                </div>

                <div className="field-stack">
                  <div className="field-grid-2">
                    <div className="field">
                      <label className="field-label" htmlFor="mi-q-date">
                        Date<span className="field-required">*</span>
                      </label>
                      <input
                        id="mi-q-date"
                        type="date"
                        value={invoiceDate}
                        onChange={(e) => setInvoiceDate(e.target.value)}
                        required
                      />
                    </div>

                    <div className="field">
                      <label className="field-label" htmlFor="mi-q-attn">
                        Kind Attn (Mr.)
                      </label>
                      <input
                        id="mi-q-attn"
                        type="text"
                        value={attendName}
                        onChange={(e) => setAttendName(e.target.value)}
                        placeholder="Contact person"
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="mi-q-company">
                      Company / Client Name
                      <span className="field-required">*</span>
                    </label>
                    <input
                      id="mi-q-company"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter company name"
                      required
                    />
                  </div>

                  <div className="field-grid-2">
                    <div className="field">
                      <label className="field-label" htmlFor="mi-q-project">
                        Project
                      </label>
                      <input
                        id="mi-q-project"
                        type="text"
                        value={project}
                        onChange={(e) => setProject(e.target.value)}
                        placeholder="Project name"
                      />
                    </div>

                    <div className="field">
                      <label className="field-label" htmlFor="mi-q-subject">
                        Quotation Subject
                      </label>
                      <input
                        id="mi-q-subject"
                        type="text"
                        value={quotainName}
                        onChange={(e) => setQuotainName(e.target.value)}
                        placeholder="Scope or title"
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="mi-q-address">
                      Address
                    </label>
                    <input
                      id="mi-q-address"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Client or site address"
                    />
                  </div>
                </div>
              </section>

              <section className="form-section">
                <div className="form-section-header">
                  <h2 className="form-section-title">Material Items</h2>
                  <span className="form-section-meta tabular-nums">
                    {items.length} / 15
                  </span>
                </div>

                <div className="items-list">
                  {items.map((item, index) => (
                    <div className="item-block" key={index}>
                      <div className="item-block-header">
                        <span className="item-index">
                          Item {index + 1}
                          {item.totalKg > 0 && (
                            <span className="form-section-meta tabular-nums">
                              {" "}
                              · {item.totalKg.toFixed(2)} kg
                            </span>
                          )}
                        </span>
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
                          htmlFor={`mi-q-desc-${index}`}
                        >
                          Description
                        </label>
                        <input
                          id={`mi-q-desc-${index}`}
                          type="text"
                          name="description"
                          value={item.description}
                          onChange={(e) => handleInputChange(index, e)}
                          placeholder="Material or section specification"
                        />
                      </div>

                      <div className="field-grid-2">
                        <div className="field">
                          <label
                            className="field-label"
                            htmlFor={`mi-q-wpm-${index}`}
                          >
                            Weight / mtr (kg)
                          </label>
                          <input
                            id={`mi-q-wpm-${index}`}
                            type="number"
                            inputMode="decimal"
                            className="input-mono"
                            name="wpm"
                            value={item.wpm}
                            onChange={(e) => handleInputChange(index, e)}
                            placeholder="Optional"
                            min="0"
                            step="any"
                          />
                        </div>

                        <div className="field">
                          <label
                            className="field-label"
                            htmlFor={`mi-q-unit-${index}`}
                          >
                            Unit
                          </label>
                          <input
                            id={`mi-q-unit-${index}`}
                            type="text"
                            name="unit"
                            value={item.unit}
                            onChange={(e) => handleInputChange(index, e)}
                            placeholder="mtr, kg, nos"
                          />
                        </div>
                      </div>

                      <div className="field-grid-2">
                        <div className="field">
                          <label
                            className="field-label"
                            htmlFor={`mi-q-qty-${index}`}
                          >
                            Quantity
                          </label>
                          <input
                            id={`mi-q-qty-${index}`}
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

                        <div className="field">
                          <label
                            className="field-label"
                            htmlFor={`mi-q-rate-${index}`}
                          >
                            Rate (₹)<span className="field-required">*</span>
                          </label>
                          <input
                            id={`mi-q-rate-${index}`}
                            type="number"
                            inputMode="decimal"
                            className="input-mono"
                            name="rate"
                            value={item.rate}
                            onChange={(e) => handleInputChange(index, e)}
                            placeholder="0.00"
                            min="0"
                            step="any"
                            required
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

              <section className="form-section">
                <div className="form-section-header">
                  <h2 className="form-section-title">Additional Charges</h2>
                  <span className="form-section-meta tabular-nums">
                    ₹{extraChargesTotal.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>

                <div className="field-grid-2">
                  <div className="field">
                    <label className="field-label" htmlFor="mi-q-fabexp">
                      Fabrication Expense (₹)
                    </label>
                    <input
                      id="mi-q-fabexp"
                      type="number"
                      inputMode="decimal"
                      className="input-mono"
                      value={fabricationExpenseAmount}
                      onChange={(e) =>
                        setFabricationExpenseAmount(e.target.value)
                      }
                      placeholder="0.00"
                      min="0"
                      step="any"
                    />
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="mi-q-wastage">
                      Wastage (₹)
                    </label>
                    <input
                      id="mi-q-wastage"
                      type="number"
                      inputMode="decimal"
                      className="input-mono"
                      value={wastageAmount}
                      onChange={(e) => setWastageAmount(e.target.value)}
                      placeholder="0.00"
                      min="0"
                      step="any"
                    />
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="mi-q-profit">
                      Net Profit (₹)
                    </label>
                    <input
                      id="mi-q-profit"
                      type="number"
                      inputMode="decimal"
                      className="input-mono"
                      value={netProfitAmount}
                      onChange={(e) => setNetProfitAmount(e.target.value)}
                      placeholder="0.00"
                      min="0"
                      step="any"
                    />
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="mi-q-transport">
                      Transport Charges (₹)
                    </label>
                    <input
                      id="mi-q-transport"
                      type="number"
                      inputMode="decimal"
                      className="input-mono"
                      value={transportChargesAmount}
                      onChange={(e) =>
                        setTransportChargesAmount(e.target.value)
                      }
                      placeholder="0.00"
                      min="0"
                      step="any"
                    />
                  </div>
                </div>

                <div className="subsection-divider">
                  <div className="item-block-header" style={{ marginBottom: 10 }}>
                    <h3 className="subsection-title" style={{ margin: 0 }}>
                      Fabrication Charges
                    </h3>
                    <span className="item-amount-value">
                      ₹{fabricationChargesAmount.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </div>

                  <div className="field-grid-3">
                    <div className="field">
                      <label className="field-label" htmlFor="mi-q-fab-unit">
                        Unit
                      </label>
                      <input
                        id="mi-q-fab-unit"
                        type="text"
                        value={fabricationChargesUnit}
                        onChange={(e) =>
                          setFabricationChargesUnit(e.target.value)
                        }
                        placeholder="kg / sqft"
                      />
                    </div>

                    <div className="field">
                      <label className="field-label" htmlFor="mi-q-fab-qty">
                        Qty
                      </label>
                      <input
                        id="mi-q-fab-qty"
                        type="number"
                        inputMode="decimal"
                        className="input-mono"
                        value={fabricationChargesQuantity}
                        onChange={(e) =>
                          setFabricationChargesQuantity(e.target.value)
                        }
                        placeholder="0"
                        min="0"
                        step="any"
                      />
                    </div>

                    <div className="field">
                      <label className="field-label" htmlFor="mi-q-fab-rate">
                        Rate (₹)
                      </label>
                      <input
                        id="mi-q-fab-rate"
                        type="number"
                        inputMode="decimal"
                        className="input-mono"
                        value={fabricationChargesRate}
                        onChange={(e) =>
                          setFabricationChargesRate(e.target.value)
                        }
                        placeholder="0"
                        min="0"
                        step="any"
                      />
                    </div>
                  </div>
                </div>
              </section>

              <section className="form-section">
                <div className="form-section-header">
                  <h2 className="form-section-title">Notes & Measurement</h2>
                  <span className="form-section-meta">Optional</span>
                </div>

                <div className="field-stack">
                  <div className="field-grid-2">
                    <div className="field">
                      <label className="field-label" htmlFor="mi-q-measure">
                        Measurement
                      </label>
                      <input
                        id="mi-q-measure"
                        type="text"
                        name="measurement"
                        value={measurement}
                        onChange={(e) => setMeasurement(e.target.value)}
                        placeholder="e.g. 240 sq.ft"
                      />
                    </div>

                    <div className="field">
                      <label className="field-label" htmlFor="mi-q-sf">
                        Per Sq.ft / Meter Note
                      </label>
                      <input
                        id="mi-q-sf"
                        type="text"
                        value={sfAmount}
                        onChange={(e) => setSfAmount(e.target.value)}
                        placeholder="e.g. ₹450 / sq.ft"
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="mi-q-note">
                      Additional Note
                    </label>
                    <input
                      id="mi-q-note"
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Terms, delivery timeline, or remarks"
                    />
                  </div>
                </div>
              </section>
            </div>

            <aside className="doc-side-col">
              <QuoteSummaryPanel
                itemsTotal={itemsTotal}
                totalKg={totalKg}
                extraChargesTotal={extraChargesTotal}
                grandTotal={grandTotal}
                submitLabel="Generate Quotation"
                itemCount={items.length}
              />
            </aside>
          </div>
        </form>
      </main>
    </div>
  );
}

export default QuotationGenerator;
