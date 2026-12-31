function EmptyState({ icon, title, description, endpointHint, action }) {
    return (
        <div className="mm-empty">
            <div className="mm-empty-icon" aria-hidden="true">
                {icon || (
                    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M9 10h.01M15 10h.01M9.5 15a3.5 3.5 0 0 1 5 0" />
                    </svg>
                )}
            </div>
            <h3>{title}</h3>
            {description && <p>{description}</p>}
            {endpointHint && (
                <p>
                    Required backend endpoint:{" "}
                    <code className="mm-empty-code">{endpointHint}</code>
                </p>
            )}
            {action}
        </div>
    );
}

export default EmptyState;
