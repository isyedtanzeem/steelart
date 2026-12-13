import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowLeftRight } from "lucide-react";

function MobileTopBar({ title, company, backTo, switchTo, switchLabel }) {
  const location = useLocation();
  const prefix = company === "Steel Art" ? "Sa" : company === "Misba Enterprises" ? "Mi" : null;

  const navItems = prefix
    ? [
        { label: "Invoice", to: `/${prefix}Invoice` },
        { label: "Delivery", to: `/${prefix}Delivery` },
        { label: "Proforma", to: `/${prefix}Proforma` },
        { label: "Quotation", to: `/${prefix}Quote` },
      ]
    : [];

  return (
    <header className="app-topbar">
      <div className="app-topbar-inner">
        <div className="topbar-left">
          {backTo && (
            <Link to={backTo} className="topbar-back" aria-label="Go back">
              <ArrowLeft size={20} strokeWidth={2} />
            </Link>
          )}
          <div className="topbar-title-group">
            <h1 className="topbar-title">{title}</h1>
            {company && company !== title && (
              <span className="topbar-company">· {company}</span>
            )}
          </div>
        </div>

        {navItems.length > 0 && (
          <nav className="topbar-nav" aria-label="Document types">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`topbar-nav-link ${location.pathname === item.to ? "active" : ""}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        {switchTo && (
          <Link to={switchTo} className="topbar-right-action">
            <ArrowLeftRight size={15} strokeWidth={2} />
            <span>{switchLabel || "Switch"}</span>
          </Link>
        )}
      </div>
    </header>
  );
}

export default MobileTopBar;
