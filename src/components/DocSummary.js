import React from "react";
import { Download } from "lucide-react";

const formatINR = (val) => {
  const num = Number(val) || 0;
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export function GstSegmentedControl({ value, onChange }) {
  const options = [
    { value: "noGst", label: "No GST" },
    { value: "cgstSgst", label: "CGST + SGST" },
    { value: "igst", label: "IGST 18%" },
  ];

  return (
    <div className="segmented-control" role="radiogroup" aria-label="GST Type">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={value === opt.value}
          className={`segmented-btn ${value === opt.value ? "is-active" : ""}`}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function TaxSummaryPanel({ subTotal, gstType, submitLabel, itemCount }) {
  let cgstAmount = 0;
  let sgstAmount = 0;
  let igstAmount = 0;
  let gstAmount = 0;

  if (gstType === "cgstSgst") {
    cgstAmount = subTotal * 0.09;
    sgstAmount = subTotal * 0.09;
    gstAmount = cgstAmount + sgstAmount;
  } else if (gstType === "igst") {
    igstAmount = subTotal * 0.18;
    gstAmount = igstAmount;
  }

  const finalAmount = subTotal + gstAmount;
  const roundedFinalAmount = Math.round(finalAmount);
  const roundOffAmount = roundedFinalAmount - finalAmount;

  return (
    <>
      <div className="summary-card">
        <div className="form-section-header">
          <h3 className="form-section-title">Summary</h3>
          <span className="form-section-meta">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </span>
        </div>

        <div className="summary-rows">
          <div className="summary-row">
            <span>Subtotal</span>
            <strong>{formatINR(subTotal)}</strong>
          </div>

          {gstType === "cgstSgst" && (
            <>
              <div className="summary-row">
                <span>CGST (9%)</span>
                <strong>{formatINR(cgstAmount)}</strong>
              </div>
              <div className="summary-row">
                <span>SGST (9%)</span>
                <strong>{formatINR(sgstAmount)}</strong>
              </div>
            </>
          )}

          {gstType === "igst" && (
            <div className="summary-row">
              <span>IGST (18%)</span>
              <strong>{formatINR(igstAmount)}</strong>
            </div>
          )}

          {gstType === "noGst" && (
            <div className="summary-row">
              <span>GST</span>
              <strong>{formatINR(0)}</strong>
            </div>
          )}

          <div className="summary-row">
            <span>Round Off</span>
            <strong>
              {roundOffAmount >= 0 ? "+" : ""}
              {roundOffAmount.toFixed(2)}
            </strong>
          </div>

          <div className="summary-divider" />

          <div className="summary-total-row">
            <span className="summary-total-label">Total Payable</span>
            <span className="summary-total-value">
              {formatINR(roundedFinalAmount)}
            </span>
          </div>
        </div>

        <div className="desktop-submit-wrap">
          <button className="primary-cta-btn primary-cta-btn--full" type="submit">
            <Download size={18} strokeWidth={2.2} />
            <span>{submitLabel}</span>
          </button>
        </div>
      </div>

      <div className="mobile-sticky-bar">
        <div className="mobile-sticky-inner">
          <div className="mobile-sticky-total">
            <span className="mobile-sticky-caption">Grand Total</span>
            <span className="mobile-sticky-amount">
              {formatINR(roundedFinalAmount)}
            </span>
          </div>
          <button className="primary-cta-btn" type="submit">
            <Download size={17} strokeWidth={2.2} />
            <span>{submitLabel}</span>
          </button>
        </div>
      </div>
    </>
  );
}

export function QuoteSummaryPanel({
  itemsTotal,
  totalKg,
  extraChargesTotal,
  grandTotal,
  submitLabel,
  itemCount,
}) {
  return (
    <>
      <div className="summary-card">
        <div className="form-section-header">
          <h3 className="form-section-title">Quotation Summary</h3>
          <span className="form-section-meta">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </span>
        </div>

        <div className="summary-rows">
          <div className="summary-row">
            <span>Items Subtotal</span>
            <strong>{formatINR(itemsTotal)}</strong>
          </div>
          <div className="summary-row">
            <span>Additional Charges</span>
            <strong>{formatINR(extraChargesTotal)}</strong>
          </div>
          <div className="summary-row">
            <span>Total Weight</span>
            <strong>{(Number(totalKg) || 0).toFixed(2)} kg</strong>
          </div>

          <div className="summary-divider" />

          <div className="summary-total-row">
            <span className="summary-total-label">Estimated Total</span>
            <span className="summary-total-value">{formatINR(grandTotal)}</span>
          </div>
        </div>

        <div className="desktop-submit-wrap">
          <button className="primary-cta-btn primary-cta-btn--full" type="submit">
            <Download size={18} strokeWidth={2.2} />
            <span>{submitLabel}</span>
          </button>
        </div>
      </div>

      <div className="mobile-sticky-bar">
        <div className="mobile-sticky-inner">
          <div className="mobile-sticky-total">
            <span className="mobile-sticky-caption">
              Total · {(Number(totalKg) || 0).toFixed(2)} kg
            </span>
            <span className="mobile-sticky-amount">{formatINR(grandTotal)}</span>
          </div>
          <button className="primary-cta-btn" type="submit">
            <Download size={17} strokeWidth={2.2} />
            <span>{submitLabel}</span>
          </button>
        </div>
      </div>
    </>
  );
}
