import React from "react";
import { Link } from "react-router-dom";
import { FileText, Truck, FileCheck2, Calculator, ChevronRight } from "lucide-react";
import MobileTopBar from "../components/MobileTopBar";
import "./Home.css";

const DOCUMENTS = [
  {
    to: "/MiInvoice",
    title: "Tax Invoice",
    subtitle: "Billed & shipped GST invoice with bank details",
    icon: FileText,
  },
  {
    to: "/MiDelivery",
    title: "Delivery Challan",
    subtitle: "Dispatch & consignment note with vehicle info",
    icon: Truck,
  },
  {
    to: "/MiProforma",
    title: "Proforma Invoice",
    subtitle: "Pre-billing estimate with GST breakdown",
    icon: FileCheck2,
  },
  {
    to: "/MiQuote",
    title: "Quotation",
    subtitle: "Weight-based material & fabrication quote",
    icon: Calculator,
  },
];

function MiHome() {
  return (
    <div className="hub-page theme-mi">
      <MobileTopBar
        title="Misba Enterprises"
        backTo="/"
        switchTo="/SaHome"
        switchLabel="Steel Art"
      />

      <main className="hub-main">
        <section className="hub-hero">
          <p className="hub-kicker">Misba Enterprises</p>
          <h2 className="hub-title">Choose a document to generate</h2>
          <div className="hub-meta-strip">
            <span className="tabular-nums">GSTIN 29AALPZ8892L2Z7</span>
            <span className="hub-meta-sep" aria-hidden="true">·</span>
            <span>+91 8073 761 599</span>
            <span className="hub-meta-sep" aria-hidden="true">·</span>
            <span>Bengaluru</span>
          </div>
        </section>

        <section className="doc-grid" aria-label="Misba Enterprises Documents">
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
            <strong>Address:</strong> Ground Floor, No. 6/17/9, Muneer Mandir 12th Cross, Kaveri Nagar, Hongasandra, Bommanahalli, Bengaluru
          </span>
          <span>
            <strong>Bank:</strong> Kotak Mahindra Bank · A/C{" "}
            <span className="tabular-nums">8846151023</span> · IFSC{" "}
            <span className="tabular-nums">KKBK0008057</span>
          </span>
        </footer>
      </main>
    </div>
  );
}

export default MiHome;