function StatusBanner({ type = "info", title, message, onClose, children }) {
    if (!message && !children) return null;

    const icons = {
        error: (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
        ),
        success: (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="m9 12 2 2 4-4" />
            </svg>
        ),
        warning: (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
        ),
        info: (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
        )
    };

    return (
        <div
            className={`mm-banner mm-banner-${type}`}
            role={type === "error" ? "alert" : "status"}
        >
            <span className="mm-banner-icon" aria-hidden="true">
                {icons[type] || icons.info}
            </span>
            <div className="mm-banner-content">
                {title && <span className="mm-banner-title">{title}</span>}
                {message && <span>{message}</span>}
                {children}
            </div>
            {onClose && (
                <button
                    type="button"
                    className="mm-banner-close"
                    onClick={onClose}
                    aria-label="Dismiss message"
                >
                    ×
                </button>
            )}
        </div>
    );
}

export default StatusBanner;
