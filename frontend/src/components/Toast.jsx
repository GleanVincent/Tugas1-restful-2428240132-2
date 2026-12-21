import { useEffect } from "react";
import { CheckCircleIcon, CloseIcon } from "./Icons";

export default function Toast({ message, onDismiss }) {
  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(onDismiss, 3600);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <div className="toast-region" role="status" aria-live="polite">
      <div className="toast-card">
        <span className="toast-icon">
          <CheckCircleIcon size={18} />
        </span>
        <span className="toast-text">{message}</span>
        <button
          type="button"
          className="toast-close"
          aria-label="Tutup notifikasi"
          onClick={onDismiss}
        >
          <CloseIcon size={14} />
        </button>
      </div>
    </div>
  );
}
