import React from "react";
import { Link } from "react-router-dom";
import { FileText, Truck, FileCheck2, Calculator, ChevronRight } from "lucide-react";
import MobileTopBar from "../components/MobileTopBar";
import "./Home.css";

const DOCUMENTS = [
  {
    to: "/SaInvoice",
    title: "Tax Invoice",
    subtitle: "Billed & shipped GST invoice with bank details",
    icon: FileText,
  },
  {
    to: "/SaDelivery",
    title: "Delivery Challan",
    subtitle: "Dispatch & consignment note with vehicle info",
    icon: Truck,
  },
  {
    to: "/SaProforma",
    title: "Proforma Invoice",
    subtitle: "Pre-billing estimate with GST breakdown",
    icon: FileCheck2,
  },
  {
    to: "/SaQuote",
    title: "Quotation",
    subtitle: "Weight-based material & fabrication quote",
    icon: Calculator,
  },
];

function SaHome() {
  return (
    <div className="hub-page theme-sa">
      <MobileTopBar
        title="Steel Art"
        backTo="/"
        switchTo="/MiHome"
        switchLabel="Misba"
      />

      <main className="hub-main">
        <section className="hub-hero">
          <p className="hub-kicker">Steel Art</p>
          <h2 className="hub-title">Choose a document to generate</h2>
          <div className="hub-meta-strip">
            <span className="tabular-nums">GSTIN 29AALPZ8892L1Z8</span>
            <span className="hub-meta-sep" aria-hidden="true">·</span>
            <span>+91 9900 693 336</span>
            <span className="hub-meta-sep" aria-hidden="true">·</span>
            <span>Bengaluru</span>
          </div>
        </section>

        <section className="doc-grid" aria-label="Steel Art Documents">
          {DOCUMENTS.map((doc) => {
            const Icon = doc.icon;
            return (
              <Link key={doc.to} to={doc.to} className="doc-card">
                <div className="doc-card-icon">
                  <Icon size={22} strokeWidth={2} />
                </div>
                <div className="doc-card-body">
                  <h3 className="doc-card-title">{doc.title}</h3>
                  <p className="doc-card-sub">{doc.subtitle}</p>
                </div>
                <ChevronRight size={18} className="doc-card-chevron" />
              </Link>
            );
          })}
        </section>

        <footer className="hub-company-strip">
          <span>
            <strong>Address:</strong> Ground Floor, 240/2, Amalodbhava Nagara, Begur Main Road, Bengaluru - 560068
          </span>
          <span>
            <strong>Bank:</strong> Kotak Mahindra Bank · A/C{" "}
            <span className="tabular-nums">8073761599</span> · IFSC{" "}
            <span className="tabular-nums">KKBK0008057</span>
          </span>
        </footer>
      </main>
    </div>
  );
}

export default SaHome;