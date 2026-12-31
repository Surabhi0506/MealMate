import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBanner from "../components/StatusBanner";
import EmptyState from "../components/EmptyState";
import AddCustomerForm from "../components/AddCustomerForm";
import { apiRequest } from "../utils/api";
import { getInitials, getUser } from "../utils/auth";
import "./NutritionistDashboard.css";

function NutritionistDashboard() {
    const storedUser = getUser();
    const [profile, setProfile] = useState(null);
    const [customers, setCustomers] = useState([]);
    const [recipes, setRecipes] = useState([]);
    const [activeMealPlans, setActiveMealPlans] = useState(0);
    const [totalMealPlans, setTotalMealPlans] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function loadDashboard() {
            try {
                const [profileRes, customersRes, recipesRes, plansRes] = await Promise.all([
                    apiRequest("/api/nutritionist/profile", { signal: controller.signal }),
                    apiRequest("/api/nutritionist/customers", { signal: controller.signal }),
                    apiRequest("/api/recipes", { signal: controller.signal }),
                    apiRequest("/api/meal-plans", { signal: controller.signal })
                ]);
                setProfile(profileRes.profile || null);
                setCustomers(customersRes.customers || []);
                setRecipes(recipesRes.recipes || []);
                setActiveMealPlans(plansRes.activeMealPlans ?? 0);
                setTotalMealPlans(plansRes.totalMealPlans ?? 0);
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message || "Unable to load dashboard data.");
                }
            } finally {
                setLoading(false);
            }
        }

        loadDashboard();
        return () => controller.abort();
    }, []);

    const name = profile?.name || storedUser?.name || "Nutritionist";
    const completedProfiles = customers.filter((c) => c.profile_completed).length;
    const recentCustomers = customers.slice(0, 5);

    const handleCustomerAssigned = (newCustomer) => {
        if (!newCustomer) return;
        setCustomers((prev) => {
            if (prev.some((c) => c.user_id === newCustomer.user_id)) return prev;
            return [...prev, newCustomer].sort((a, b) =>
                (a.name || "").localeCompare(b.name || "")
            );
        });
    };

    return (
        <AppLayout title="Nutritionist Dashboard">
            {loading ? (
                <LoadingSpinner message="Loading your nutritionist workspace..." />
            ) : (
                <>
                    {error && (
                        <StatusBanner
                            type="error"
                            title="Dashboard load issue"
                            message={error}
                            onClose={() => setError("")}
                        />
                    )}

                    {/* Welcome Banner */}
                    <section className="nd-hero">
                        <div>
                            <span className="nd-hero-badge">
                                {profile?.specialization || "Nutritionist Workspace"}
                                {profile?.nutritionist_id
                                    ? ` · ID #${profile.nutritionist_id}`
                                    : ""}
                            </span>
                            <h1>Welcome back, {name.split(" ")[0]}!</h1>
                            <p>
                                Manage your assigned customers, build your recipe library,
                                configure ingredients, and prepare personalized weekly meal plans.
                            </p>
                        </div>
                        <div className="nd-hero-actions">
                            <Link
                                to="/nutritionist/recipes"
                                className="mm-btn"
                                style={{ background: "#fff", color: "#175c38" }}
                            >
                                Manage Recipes
                            </Link>
                            <Link
                                to="/nutritionist/meal-plans/create"
                                className="mm-btn"
                                style={{
                                    background: "rgba(255,255,255,0.18)",
                                    color: "#fff",
                                    borderColor: "rgba(255,255,255,0.35)"
                                }}
                            >
                                Create Meal Plan
                            </Link>
                        </div>
                    </section>

                    {/* Stat Cards */}
                    <section className="nd-stats-grid" aria-label="Key metrics">
                        <div className="nd-stat-card">
                            <div className="nd-stat-top">
                                <span className="nd-stat-label">Assigned Customers</span>
                                <span className="nd-stat-icon">
                                    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                        <circle cx="9" cy="7" r="4" />
                                    </svg>
                                </span>
                            </div>
                            <div className="nd-stat-value">{customers.length}</div>
                            <div className="nd-stat-note">
                                {completedProfiles} profile{completedProfiles === 1 ? "" : "s"} completed
                            </div>
                        </div>

                        <div className="nd-stat-card">
                            <div className="nd-stat-top">
                                <span className="nd-stat-label">My Recipes</span>
                                <span className="nd-stat-icon mint">
                                    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                                    </svg>
                                </span>
                            </div>
                            <div className="nd-stat-value">{recipes.length}</div>
                            <div className="nd-stat-note">Live from your recipe library</div>
                        </div>

                        <div className="nd-stat-card">
                            <div className="nd-stat-top">
                                <span className="nd-stat-label">Active Meal Plans</span>
                                <span className="nd-stat-icon amber">
                                    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="3" y="4" width="18" height="18" rx="2" />
                                        <line x1="3" y1="10" x2="21" y2="10" />
                                    </svg>
                                </span>
                            </div>
                            <div className="nd-stat-value">{activeMealPlans}</div>
                            <div className="nd-stat-note">
                                {totalMealPlans} total plan{totalMealPlans === 1 ? "" : "s"} created
                            </div>
                        </div>

                        <div className="nd-stat-card">
                            <div className="nd-stat-top">
                                <span className="nd-stat-label">Verification</span>
                                <span className="nd-stat-icon sky">
                                    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                        <path d="m9 12 2 2 4-4" />
                                    </svg>
                                </span>
                            </div>
                            <div className="nd-stat-value" style={{ fontSize: "1.25rem", paddingTop: 4 }}>
                                {profile?.is_verified ? "Verified" : "Pending"}
                            </div>
                            <div className="nd-stat-note">
                                {profile?.experience_years !== null && profile?.experience_years !== undefined
                                    ? `${profile.experience_years} yrs experience`
                                    : "Complete your profile bio"}
                            </div>
                        </div>
                    </section>

                    <div className="nd-main-grid">
                        {/* Recently Assigned Customers */}
                        <section className="mm-card">
                            <div className="mm-section-header">
                                <div>
                                    <h2 className="mm-section-title">Assigned Customers</h2>
                                    <p className="mm-muted" style={{ margin: "2px 0 0" }}>
                                        Share your Nutritionist ID{" "}
                                        {profile?.nutritionist_id ? (
                                            <code className="mm-inline-code">
                                                {profile.nutritionist_id}
                                            </code>
                                        ) : null}{" "}
                                        when registering new customers
                                    </p>
                                </div>
                                <Link
                                    to="/nutritionist/customers"
                                    className="mm-btn mm-btn-secondary mm-btn-sm"
                                >
                                    View All →
                                </Link>
                            </div>

                            {recentCustomers.length === 0 ? (
                                <EmptyState
                                    title="No customers assigned yet"
                                    description="Customers who register using your Nutritionist ID will appear here so you can review their goals and build meal plans."
                                />
                            ) : (
                                <div>
                                    {recentCustomers.map((customer) => (
                                        <div className="nd-customer-row" key={customer.user_id}>
                                            <div className="nd-customer-left">
                                                <span className="mm-avatar">
                                                    {getInitials(customer.name)}
                                                </span>
                                                <div style={{ minWidth: 0 }}>
                                                    <strong>{customer.name}</strong>
                                                    <small>
                                                        {customer.diet_type || "Diet not set"} ·{" "}
                                                        {customer.goal || "Goal not set"}
                                                    </small>
                                                </div>
                                            </div>
                                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                <span
                                                    className={`mm-badge ${
                                                        customer.profile_completed
                                                            ? "mm-badge-mint"
                                                            : "mm-badge-amber"
                                                    }`}
                                                >
                                                    {customer.profile_completed ? "Ready" : "Incomplete"}
                                                </span>
                                                <Link
                                                    to={`/nutritionist/customers/${customer.user_id}`}
                                                    className="mm-btn mm-btn-outline mm-btn-sm"
                                                >
                                                    Open
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Right column: Add Customer + Quick Actions */}
                        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                            <section className="mm-card mm-card-soft">
                                <div className="mm-section-header">
                                    <div>
                                        <h2 className="mm-section-title">Add Customer</h2>
                                        <p className="mm-muted" style={{ margin: "2px 0 0" }}>
                                            Link an unassigned customer using ID &amp; exact name
                                        </p>
                                    </div>
                                </div>
                                <AddCustomerForm onAssigned={handleCustomerAssigned} compact />
                            </section>

                            <section className="mm-card mm-card-soft">
                                <div className="mm-section-header">
                                    <h2 className="mm-section-title">Quick Actions</h2>
                                </div>
                                <div className="nd-quick-grid">
                                    <Link to="/nutritionist/recipes" className="nd-quick-item">
                                        <span className="nd-stat-icon mint">
                                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                                <line x1="12" y1="5" x2="12" y2="19" />
                                                <line x1="5" y1="12" x2="19" y2="12" />
                                            </svg>
                                        </span>
                                        <div>
                                            <strong>Add or Edit Recipes</strong>
                                            <span>Keep nutritional macros up to date</span>
                                        </div>
                                    </Link>

                                    <Link to="/nutritionist/ingredients" className="nd-quick-item">
                                        <span className="nd-stat-icon">
                                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                                                <path d="M2 17l10 5 10-5" />
                                            </svg>
                                        </span>
                                        <div>
                                            <strong>Manage Ingredients</strong>
                                            <span>Edit quantities and units per recipe</span>
                                        </div>
                                    </Link>

                                    <Link to="/nutritionist/meal-plans/create" className="nd-quick-item">
                                        <span className="nd-stat-icon amber">
                                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                                <rect x="3" y="4" width="18" height="18" rx="2" />
                                                <line x1="3" y1="10" x2="21" y2="10" />
                                            </svg>
                                        </span>
                                        <div>
                                            <strong>Create Meal Plan</strong>
                                            <span>Draft a weekly plan for a customer</span>
                                        </div>
                                    </Link>

                                    <Link to="/nutritionist/profile" className="nd-quick-item">
                                        <span className="nd-stat-icon sky">
                                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                                                <circle cx="12" cy="7" r="4" />
                                            </svg>
                                        </span>
                                        <div>
                                            <strong>Update Nutritionist Profile</strong>
                                            <span>Edit specialization, experience &amp; bio</span>
                                        </div>
                                    </Link>
                                </div>
                            </section>
                        </div>
                    </div>
                </>
            )}
        </AppLayout>
    );
}

export default NutritionistDashboard;
