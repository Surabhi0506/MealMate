import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBanner from "../components/StatusBanner";
import EmptyState from "../components/EmptyState";
import ConfirmModal from "../components/ConfirmModal";
import AddCustomerForm from "../components/AddCustomerForm";
import { apiRequest } from "../utils/api";
import { getInitials } from "../utils/auth";
import "./MyCustomers.css";

function MyCustomers() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");
    const [dietFilter, setDietFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [showAddForm, setShowAddForm] = useState(false);

    const [removeTarget, setRemoveTarget] = useState(null);
    const [removing, setRemoving] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchCustomers() {
            try {
                const data = await apiRequest("/api/nutritionist/customers", {
                    signal: controller.signal
                });
                setCustomers(data.customers || []);
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message || "Unable to load assigned customers.");
                }
            } finally {
                setLoading(false);
            }
        }

        fetchCustomers();
        return () => controller.abort();
    }, []);

    const handleCustomerAssigned = (newCustomer) => {
        if (!newCustomer) return;
        setCustomers((prev) => {
            if (prev.some((c) => c.user_id === newCustomer.user_id)) return prev;
            return [...prev, newCustomer].sort((a, b) =>
                (a.name || "").localeCompare(b.name || "")
            );
        });
    };

    const confirmRemove = async () => {
        if (!removeTarget) return;
        setError("");
        setSuccess("");
        try {
            setRemoving(true);
            const data = await apiRequest(
                `/api/nutritionist/customers/${removeTarget.user_id}`,
                { method: "DELETE" }
            );
            setCustomers((prev) =>
                prev.filter((c) => c.user_id !== removeTarget.user_id)
            );
            setSuccess(data.message || `${removeTarget.name} removed from your list.`);
            setRemoveTarget(null);
        } catch (err) {
            setRemoveTarget(null);
            setError(err.message || "Unable to remove customer.");
        } finally {
            setRemoving(false);
        }
    };

    const dietOptions = useMemo(() => {
        const set = new Set(customers.map((c) => c.diet_type).filter(Boolean));
        return Array.from(set);
    }, [customers]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return customers.filter((c) => {
            const matchesSearch =
                !q ||
                (c.name || "").toLowerCase().includes(q) ||
                (c.email || "").toLowerCase().includes(q) ||
                String(c.user_id).includes(q) ||
                (c.goal || "").toLowerCase().includes(q);
            const matchesDiet = dietFilter === "all" || c.diet_type === dietFilter;
            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "complete" && c.profile_completed) ||
                (statusFilter === "incomplete" && !c.profile_completed);
            return matchesSearch && matchesDiet && matchesStatus;
        });
    }, [customers, search, dietFilter, statusFilter]);

    return (
        <AppLayout title="My Customers">
            <div className="mm-page-header">
                <div>
                    <h1 className="mm-page-title">My Customers</h1>
                    <p className="mm-page-subtitle">
                        Add unassigned customers using their Customer ID &amp; Name, and manage only your own clients.
                    </p>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <button
                        type="button"
                        className="mm-btn mm-btn-primary"
                        onClick={() => setShowAddForm((prev) => !prev)}
                    >
                        {showAddForm ? "Close Form" : "+ Add Customer"}
                    </button>
                    <Link to="/nutritionist/meal-plans/create" className="mm-btn mm-btn-secondary">
                        Create Meal Plan
                    </Link>
                </div>
            </div>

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

            {/* Add Customer Card */}
            {showAddForm && (
                <section className="mm-card mm-card-soft" style={{ marginBottom: 22 }}>
                    <div className="mm-section-header">
                        <div>
                            <h2 className="mm-section-title">Add Customer by ID &amp; Name</h2>
                            <p className="mm-muted" style={{ margin: "2px 0 0" }}>
                                Both Customer ID and exact full name must match. Customers already assigned to another nutritionist cannot be added.
                            </p>
                        </div>
                    </div>
                    <AddCustomerForm
                        onAssigned={handleCustomerAssigned}
                        onCancel={() => setShowAddForm(false)}
                    />
                </section>
            )}

            {loading ? (
                <LoadingSpinner message="Fetching assigned customers..." />
            ) : (
                <section className="mm-card">
                    <div className="mc-toolbar">
                        <input
                            type="text"
                            className="mm-input"
                            placeholder="Search by name, ID, email, or goal..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <select
                            className="mm-select"
                            value={dietFilter}
                            onChange={(e) => setDietFilter(e.target.value)}
                            aria-label="Filter by diet type"
                        >
                            <option value="all">All Diet Types</option>
                            {dietOptions.map((d) => (
                                <option key={d} value={d}>
                                    {d}
                                </option>
                            ))}
                        </select>
                        <select
                            className="mm-select"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            aria-label="Filter by profile status"
                        >
                            <option value="all">All Statuses</option>
                            <option value="complete">Profile Complete</option>
                            <option value="incomplete">Incomplete</option>
                        </select>
                        <span className="mc-count-pill">
                            Showing {filtered.length} of {customers.length}
                        </span>
                    </div>

                    {customers.length === 0 ? (
                        <EmptyState
                            title="No customers assigned yet"
                            description="Ask your customer for their Customer ID (shown on their dashboard and profile) and full name, then click Add Customer above."
                            action={
                                <button
                                    type="button"
                                    className="mm-btn mm-btn-primary mm-btn-sm"
                                    onClick={() => setShowAddForm(true)}
                                >
                                    + Add First Customer
                                </button>
                            }
                        />
                    ) : filtered.length === 0 ? (
                        <EmptyState
                            title="No matching customers"
                            description="Try clearing your search term or switching the diet and status filters."
                            action={
                                <button
                                    type="button"
                                    className="mm-btn mm-btn-secondary mm-btn-sm"
                                    onClick={() => {
                                        setSearch("");
                                        setDietFilter("all");
                                        setStatusFilter("all");
                                    }}
                                >
                                    Clear Filters
                                </button>
                            }
                        />
                    ) : (
                        <div className="mm-table-wrap">
                            <table className="mm-table">
                                <thead>
                                    <tr>
                                        <th>Customer</th>
                                        <th>ID</th>
                                        <th>Age / Gender</th>
                                        <th>Height / Weight</th>
                                        <th>Goal</th>
                                        <th>Diet Type</th>
                                        <th>Status</th>
                                        <th style={{ textAlign: "right" }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((customer) => (
                                        <tr key={customer.user_id}>
                                            <td>
                                                <div className="mc-name-cell">
                                                    <span className="mm-avatar">
                                                        {getInitials(customer.name)}
                                                    </span>
                                                    <div>
                                                        <strong>{customer.name}</strong>
                                                        <small>{customer.email}</small>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <span className="mm-badge mm-badge-neutral">
                                                    #{customer.user_id}
                                                </span>
                                            </td>
                                            <td>
                                                {customer.age ? `${customer.age} yrs` : "—"}
                                                {customer.gender ? ` · ${customer.gender}` : ""}
                                            </td>
                                            <td>
                                                {customer.height ? `${customer.height} cm` : "—"} /{" "}
                                                {customer.weight ? `${customer.weight} kg` : "—"}
                                            </td>
                                            <td>{customer.goal || "—"}</td>
                                            <td>
                                                <span className="mm-badge mm-badge-purple">
                                                    {customer.diet_type || "Not set"}
                                                </span>
                                            </td>
                                            <td>
                                                <span
                                                    className={`mm-badge ${
                                                        customer.profile_completed
                                                            ? "mm-badge-mint"
                                                            : "mm-badge-amber"
                                                    }`}
                                                >
                                                    {customer.profile_completed
                                                        ? "Complete"
                                                        : "Incomplete"}
                                                </span>
                                            </td>
                                            <td style={{ textAlign: "right" }}>
                                                <div style={{ display: "inline-flex", gap: 6 }}>
                                                    <Link
                                                        to={`/nutritionist/customers/${customer.user_id}`}
                                                        className="mm-btn mm-btn-secondary mm-btn-sm"
                                                    >
                                                        View Details
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        className="mm-btn mm-btn-danger mm-btn-sm"
                                                        onClick={() => setRemoveTarget(customer)}
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            )}

            <ConfirmModal
                open={Boolean(removeTarget)}
                title="Remove this customer?"
                message={`Unassign ${removeTarget?.name || ""} (ID #${removeTarget?.user_id || ""}) from your customer list? They will become unassigned and can be added by another nutritionist.`}
                confirmLabel="Remove Customer"
                variant="danger"
                loading={removing}
                onConfirm={confirmRemove}
                onCancel={() => setRemoveTarget(null)}
            />
        </AppLayout>
    );
}

export default MyCustomers;
