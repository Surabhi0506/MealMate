import { useEffect } from "react";
import "./ConfirmModal.css";

function ConfirmModal({
    open,
    title = "Are you sure?",
    message,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    variant = "danger",
    loading = false,
    onConfirm,
    onCancel
}) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => {
            if (e.key === "Escape" && !loading) onCancel?.();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, loading, onCancel]);

    if (!open) return null;

    return (
        <div
            className="mm-modal-backdrop mm-scope"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mm-confirm-title"
            onClick={() => {
                if (!loading) onCancel?.();
            }}
        >
            <div className="mm-modal-box" onClick={(e) => e.stopPropagation()}>
                <h3 id="mm-confirm-title" className="mm-modal-title">
                    {title}
                </h3>
                <p className="mm-modal-message">{message}</p>
                <div className="mm-modal-actions">
                    <button
                        type="button"
                        className="mm-btn mm-btn-outline"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        className={`mm-btn ${
                            variant === "danger" ? "mm-btn-danger" : "mm-btn-primary"
                        }`}
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        {loading ? "Processing..." : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmModal;
