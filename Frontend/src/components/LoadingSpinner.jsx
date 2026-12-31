function LoadingSpinner({ message = "Loading...", inline = false }) {
    if (inline) {
        return <span className="mm-spinner mm-spinner-sm" aria-hidden="true" />;
    }

    return (
        <div className="mm-loading" role="status" aria-live="polite">
            <div className="mm-spinner" />
            <span>{message}</span>
        </div>
    );
}

export default LoadingSpinner;
