import { useEffect, useRef } from "react";
import { AlertIcon, LogoutIcon } from "./Icons";

export default function ConfirmDialog({
  title,
  message,
  confirmLabel = "Konfirmasi",
  variant = "danger",
  busy = false,
  error = "",
  onCancel,
  onConfirm,
}) {
  const cancelButtonRef = useRef(null);

  useEffect(() => {
    cancelButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape" && !busy) onCancel();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [busy, onCancel]);

  function handleOverlayClick(event) {
    if (event.target === event.currentTarget && !busy) {
      onCancel();
    }
  }

  return (
    <div className="confirm-overlay" onClick={handleOverlayClick}>
      <section
        className="confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
      >
        <span
          className={`confirm-icon ${variant === "danger" ? "is-danger" : ""}`}
          aria-hidden="true"
        >
          {variant === "danger" ? (
            <AlertIcon size={22} />
          ) : (
            <LogoutIcon size={20} />
          )}
        </span>
        <div className="confirm-copy">
          <h2 id="confirm-dialog-title">{title}</h2>
          <p id="confirm-dialog-message">{message}</p>
        </div>
        {error && (
          <p className="confirm-error" role="alert">
            {error}
          </p>
        )}
        <div className="confirm-actions">
          <button
            ref={cancelButtonRef}
            className="confirm-cancel"
            type="button"
            onClick={onCancel}
            disabled={busy}
          >
            Batal
          </button>
          <button
            className={`confirm-submit ${variant === "danger" ? "is-danger" : ""}`}
            type="button"
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? "Memproses..." : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
