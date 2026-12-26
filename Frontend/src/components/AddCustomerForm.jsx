import { useState } from "react";
import StatusBanner from "./StatusBanner";
import { apiRequest } from "../utils/api";

function AddCustomerForm({ onAssigned, onCancel, compact = false }) {
    const [customerId, setCustomerId] = useState("");
    const [name, setName] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        const numId = Number(customerId.trim());
        if (!Number.isInteger(numId) || numId <= 0) {
            setError("Please enter a valid positive numeric Customer ID.");
            return;
        }
        if (!name.trim()) {
            setError("Please enter the customer's registered full name.");
            return;
        }

        try {
            setSubmitting(true);
            const data = await apiRequest("/api/nutritionist/customers/assign", {
                method: "POST",
                body: {
                    customer_id: numId,
                    name: name.trim()
                }
            });
            setSuccess(data.message || "Customer added successfully!");
            setCustomerId("");
            setName("");
            onAssigned?.(data.customer);
        } catch (err) {
            setError(err.message || "Unable to add customer.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            {error && (
                <StatusBanner
                    type="error"
                    message={error}
                    onClose={() => setError("")}
                />
            )}
            {success && (
                <StatusBanner
                    type="success"
                    message={success}
                    onClose={() => setSuccess("")}
                />
            )}

            <div className={compact ? "mm-form-group" : "mm-form-grid"} style={compact ? { gap: 12 } : undefined}>
                <div className="mm-form-group">
                    <label className="mm-label" htmlFor={compact ? "dash-cust-id" : "mc-cust-id"}>
                        Customer ID <span className="mm-required">*</span>
                    </label>
                    <input
                        id={compact ? "dash-cust-id" : "mc-cust-id"}
                        type="number"
                        min="1"
                        step="1"
                        className="mm-input"
                        placeholder="e.g., 12"
                        value={customerId}
                        onChange={(e) => setCustomerId(e.target.value)}
                        required
                    />
                </div>

                <div className="mm-form-group">
                    <label className="mm-label" htmlFor={compact ? "dash-cust-name" : "mc-cust-name"}>
                        Customer Full Name <span className="mm-required">*</span>
                    </label>
                    <input
                        id={compact ? "dash-cust-name" : "mc-cust-name"}
                        type="text"
                        className="mm-input"
                        placeholder="Exact registered name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
                {onCancel && (
                    <button
                        type="button"
                        className="mm-btn mm-btn-outline mm-btn-sm"
                        onClick={onCancel}
                        disabled={submitting}
                    >
                        Cancel
                    </button>
                )}
                <button
                    type="submit"
                    className="mm-btn mm-btn-primary mm-btn-sm"
                    disabled={submitting}
                    style={compact && !onCancel ? { width: "100%" } : undefined}
                >
                    {submitting ? "Adding Customer..." : "+ Add Customer"}
                </button>
            </div>
        </form>
    );
}

export default AddCustomerForm;
