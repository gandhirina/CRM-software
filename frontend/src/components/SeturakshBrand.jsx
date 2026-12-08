import React from "react";

/**
 * Renders the full Seturaksh logo lockup: circular emblem plus stacked company name
 * ("SETURAKSH / SUSTAINABLE / EngiSafe Private Limited") for sidebar and invoice headers.
 */
export function SeturakshBrand({ variant = "sidebar", showTagline = true }) {
  const isSidebar = variant === "sidebar";
  const isCompact = variant === "compact";

  return (
    <div
      className={`seturaksh-lockup seturaksh-lockup--${variant}`}
      aria-label="SETURAKSH SUSTAINABLE EngiSafe Private Limited"
    >
      <div className="seturaksh-emblem-wrap">
        <img
          src="/seturaksh-logo.png"
          alt="Seturaksh Logo"
          className="seturaksh-emblem-img"
        />
      </div>

      <div className="seturaksh-wordmark">
        <div className="seturaksh-title">SETURAKSH</div>
        {showTagline && !isCompact && (
          <div className="seturaksh-sub-row">
            <span className="seturaksh-rule" aria-hidden="true" />
            <span className="seturaksh-sub">SUSTAINABLE</span>
            <span className="seturaksh-rule" aria-hidden="true" />
          </div>
        )}
        <div className="seturaksh-entity">
          {isSidebar || !isCompact
            ? "EngiSafe Private Limited"
            : "Sustainable EngiSafe Pvt. Ltd."}
        </div>
      </div>
    </div>
  );
}
