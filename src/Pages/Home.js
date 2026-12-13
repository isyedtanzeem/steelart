import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import saLogo from "./Images/saLogo.png";
import MobileTopBar from "../components/MobileTopBar";
import "./Home.css";

function Home() {
  return (
    <div className="hub-page">
      <MobileTopBar title="Billing Workspace" />

      <main className="hub-main">
        <section className="hub-hero">
          <p className="hub-kicker">Select company</p>
          <h2 className="hub-title">Create GST invoices, challans, and quotes</h2>
          <p className="hub-subtitle">
            Choose a business profile below to generate ready-to-share PDF documents from mobile or desktop.
          </p>
        </section>

        <section className="company-grid" aria-label="Companies">
          <Link to="/SaHome" className="company-card">
            <div className="company-card-top">
              <div className="company-mark company-mark--sa">
                <img src={saLogo} alt="Steel Art logo" />
              </div>
              <div className="company-card-info">
                <h3 className="company-name">Steel Art</h3>
                <p className="company-desc">
                  Begur Main Road, Bengaluru · GSTIN{" "}
                  <span className="tabular-nums">29AALPZ8892L1Z8</span>
                </p>
              </div>
            </div>

            <div className="company-card-footer">
              <span>Invoice · Delivery · Proforma · Quote</span>
              <span className="company-action-link company-action-link--sa">
                Open <ChevronRight size={16} strokeWidth={2.2} />
              </span>
            </div>
          </Link>

          <Link to="/MiHome" className="company-card">
            <div className="company-card-top">
              <div className="company-mark company-mark--mi" aria-hidden="true">
                ME
              </div>
              <div className="company-card-info">
                <h3 className="company-name">Misba Enterprises</h3>
                <p className="company-desc">
                  Hongasandra, Bommanahalli, Bengaluru · GSTIN{" "}
                  <span className="tabular-nums">29AALPZ8892L2Z7</span>
                </p>
              </div>
            </div>

            <div className="company-card-footer">
              <span>Invoice · Delivery · Proforma · Quote</span>
              <span className="company-action-link company-action-link--mi">
                Open <ChevronRight size={16} strokeWidth={2.2} />
              </span>
            </div>
          </Link>
        </section>
      </main>
    </div>
  );
}

export default Home;