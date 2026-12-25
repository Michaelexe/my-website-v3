import React from "react";

import useGoHome from "../../hooks/useGoHome";
import "./styles.css";

// Shared "Back" button for the project and guitar pages: returns to where you
// left off on the home page. Placement (sticky, margins, etc.) is left to the
// page via className.
function BackButton({ className = "" }) {
  const goHome = useGoHome();

  return (
    <button
      type="button"
      className={`back-btn ${className}`.trim()}
      onClick={goHome}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 -960 960 960"
        aria-hidden="true"
      >
        <path d="M400-80 0-480l400-400 71 71-329 329 329 329-71 71Z" />
      </svg>
      Back
    </button>
  );
}

export default BackButton;
