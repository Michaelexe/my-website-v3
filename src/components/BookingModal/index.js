import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import "./styles.css";

// Booking page on SyncSpace: visitors pick a free slot in my calendar and send a request.
export const BOOKING_URL = "https://syncspace.michaelexe.com/book/michaelexe";
const OPEN_EVENT = "open-booking";

/** Open the booking pop-up from anywhere (buttons, menu items). */
export function openBooking(e) {
  e?.preventDefault();
  window.dispatchEvent(new Event(OPEN_EVENT));
}

function BookingModal() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, show);
    // Old links to the removed contact section open the pop-up instead.
    if (window.location.hash === "#contact") show();
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const root = document.querySelector("#root");
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    // The page scrolls inside #root: hold it still while the pop-up is open.
    if (root) root.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      if (root) root.style.overflow = "";
    };
  }, [open]);

  return (
    <AnimatePresence onExitComplete={() => setLoaded(false)}>
      {open && (
        <motion.div
          className="booking-overlay"
          onClick={() => setOpen(false)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            className="booking-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Book a meeting with Michael"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="booking-modal__bar">
              <a href={BOOKING_URL} target="_blank" rel="noreferrer">
                Open in a new tab ↗
              </a>
              <button
                type="button"
                className="booking-modal__close"
                aria-label="Close"
                onClick={() => setOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="booking-modal__frame">
              {!loaded && (
                <div className="booking-modal__loading">Loading calendar…</div>
              )}
              <iframe
                src={`${BOOKING_URL}?embed=1`}
                title="Book a meeting with Michael"
                className={loaded ? "loaded" : ""}
                onLoad={() => setLoaded(true)}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default BookingModal;
