import React, { useEffect, useRef } from "react";

// Shows one screenshot over the whole page. Clicking anywhere closes it, since a
// tall screenshot can fill a phone. A native modal dialog also closes on Esc and
// gives focus back to the screenshot that opened it.
function ScreenshotViewer({ screenshot, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (screenshot && !dialog.open) dialog.showModal();
    if (!screenshot && dialog.open) dialog.close();
  }, [screenshot]);

  return (
    <dialog
      ref={dialogRef}
      className="screenshot-viewer"
      aria-label={screenshot?.alt}
      onClose={onClose}
      onClick={() => dialogRef.current.close()}
    >
      {screenshot && <img src={screenshot.src} alt={screenshot.alt} />}
      <button
        type="button"
        className="screenshot-viewer-close"
        aria-label="Close"
      >
        ×
      </button>
    </dialog>
  );
}

export default ScreenshotViewer;
