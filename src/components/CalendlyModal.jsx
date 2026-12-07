import { useEffect } from "react";
import { createPortal } from "react-dom";
import { DEFAULT_PODCAST_CALENDLY_URL } from "../data/podcastEvents";

/**
 * Attempts to open Calendly's official on-page popup widget.
 * Returns true if the official widget opened, or false so the caller
 * can open the React portal iframe modal fallback instead.
 */
export function openCalendlyWidget(url = DEFAULT_PODCAST_CALENDLY_URL) {
  const targetUrl = url || DEFAULT_PODCAST_CALENDLY_URL;
  if (
    typeof window !== "undefined" &&
    window.Calendly &&
    typeof window.Calendly.initPopupWidget === "function"
  ) {
    window.Calendly.initPopupWidget({ url: targetUrl });
    return true;
  }
  return false;
}

/**
 * CalendlyModal
 * Clean React portal iframe modal fallback when Calendly's external
 * popup script hasn't finished loading yet.
 */
export default function CalendlyModal({ url, title, onClose }) {
  useEffect(() => {
    if (!url) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [url, onClose]);

  if (!url) return null;

  const iframeSrc = url.includes("?")
    ? `${url}&hide_gdpr_banner=1`
    : `${url}?hide_gdpr_banner=1`;

  return createPortal(
    <div
      className="calendly-fallback-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={title || "Schedule a Call"}
      onClick={onClose}
    >
      <div
        className="calendly-fallback-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="calendly-fallback-header">
          <div>
            <span className="calendly-fallback-eyebrow">Dr P Podcast Series</span>
            <h3 className="calendly-fallback-title">{title || "Schedule a Call Now"}</h3>
          </div>
          <button
            type="button"
            className="calendly-fallback-close"
            onClick={onClose}
            aria-label="Close booking modal"
          >
            ✕
          </button>
        </div>
        <div className="calendly-fallback-body">
          <iframe
            src={iframeSrc}
            title={title || "Calendly Scheduling"}
            className="calendly-fallback-iframe"
            frameBorder="0"
          />
        </div>
      </div>
    </div>,
    document.body
  );
}
