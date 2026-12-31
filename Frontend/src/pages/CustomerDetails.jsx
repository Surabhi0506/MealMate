import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import EmptyState from "../components/EmptyState";
import { apiRequest, splitCsv } from "../utils/api";
import { getInitials } from "../utils/auth";
import "./CustomerDetails.css";

function CustomerDetails() {
    const { customerId } = useParams();
    const [customer, setCustomer] = useState(null);
    const [mealPlan, setMealPlan] = useState(null);
    const [planItems, setPlanItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function loadCustomer() {
            try {
                const [custRes, planRes] = await Promise.all([
                    apiRequest(`/api/nutritionist/customers/${customerId}`, {
                        signal: controller.signal
                    }),
                    apiRequest(`/api/meal-plans/customer/${customerId}`, {
                        signal: controller.signal
                    })
                ]);
                setCustomer(custRes.customer || null);
                setMealPlan(planRes.mealPlan || null);
                setPlanItems(planRes.items || []);
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message || "Unable to load customer details.");
                }
            } finally {
                setLoading(false);
            }
        }

        loadCustomer();
        return () => controller.abort();
    }, [customerId]);

    const allergies = splitCsv(customer?.allergies);
    const likes = splitCsv(customer?.likes);
    const dislikes = splitCsv(customer?.dislikes);
    const avoided = splitCsv(customer?.avoided_ingredients);
    const cuisines = splitCsv(customer?.preferred_cuisines);

    return (
        <AppLayout title="Customer Details">
            <div style={{ marginBottom: 16 }}>
                <Link to="/nutritionist/customers" className="mm-btn mm-btn-ghost mm-btn-sm">
                    ← Back to My Customers
                </Link>
            </div>

            {loading ? (
                <LoadingSpinner message="Loading customer profile..." />
            ) : error ? (
                <EmptyState
                    title="Could not load customer"
                    description={error}
                    action={
                        <Link to="/nutritionist/customers" className="mm-btn mm-btn-primary mm-btn-sm">
                            Back to Customers
                        </Link>
                    }
                />
            ) : customer ? (
                <>
                    {/* Header Card */}
                    <section className="mm-card cdet-header">
                        <div className="cdet-identity">
                            <span className="cdet-avatar">{getInitials(customer.name)}</span>
                            <div>
                                <h1>{customer.name}</h1>
                                <p>{customer.email}</p>
                                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                    <span
                                        className={`mm-badge ${
                                            customer.profile_completed
                                                ? "mm-badge-mint"
                                                : "mm-badge-amber"
                                        }`}
                                    >
                                        {customer.profile_completed
                                            ? "Profile Complete"
                                            : "Profile Incomplete"}
                                    </span>
                                    {customer.diet_type && (
                                        <span className="mm-badge mm-badge-purple">
                                            {customer.diet_type}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <Link
                            to={`/nutritionist/meal-plans/${customer.user_id}`}
                            className="mm-btn mm-btn-primary"
                        >
                            {mealPlan ? "Edit Meal Plan" : "Create Meal Plan"}
                        </Link>
                    </section>

                    <div className="cdet-grid">
                        {/* Personal Info & Body Metrics */}
                        <section className="mm-card">
                            <div className="mm-section-header">
                                <h2 className="mm-section-title">Personal Information & Metrics</h2>
                            </div>
                            <div className="cdet-kv-grid">
                                <div className="cdet-kv">
                                    <span>Age</span>
                                    <strong>{customer.age ? `${customer.age} years` : "Not set"}</strong>
                                </div>
                                <div className="cdet-kv">
                                    <span>Gender</span>
                                    <strong>{customer.gender || "Not set"}</strong>
                                </div>
                                <div className="cdet-kv">
                                    <span>Height</span>
                                    <strong>{customer.height ? `${customer.height} cm` : "Not set"}</strong>
                                </div>
                                <div className="cdet-kv">
                                    <span>Current Weight</span>
                                    <strong>{customer.weight ? `${customer.weight} kg` : "Not set"}</strong>
                                </div>
                                <div className="cdet-kv">
                                    <span>Target Weight</span>
                                    <strong>
                                        {customer.target_weight ? `${customer.target_weight} kg` : "Not set"}
                                    </strong>
                                </div>
                                <div className="cdet-kv">
                                    <span>Activity Level</span>
                                    <strong>{customer.activity_level || "Not set"}</strong>
                                </div>
                                <div className="cdet-kv">
                                    <span>Primary Goal</span>
                                    <strong>{customer.goal || "Not set"}</strong>
                                </div>
                                <div className="cdet-kv">
                                    <span>Timeframe</span>
                                    <strong>{customer.goal_timeframe || "Not set"}</strong>
                                </div>
                                <div className="cdet-kv">
                                    <span>Meals per Day</span>
                                    <strong>{customer.meals_per_day || "Not set"}</strong>
                                </div>
                                <div className="cdet-kv">
                                    <span>Motivation</span>
                                    <strong>{customer.goal_reason || "Not set"}</strong>
                                </div>
                            </div>
                        </section>

                        {/* Dietary Preferences */}
                        <section className="mm-card">
                            <div className="mm-section-header">
                                <h2 className="mm-section-title">Dietary Preferences & Restrictions</h2>
                            </div>

                            <div className="cdet-pref-block">
                                <span className="cdet-pref-label">Preferred Cuisines</span>
                                {cuisines.length ? (
                                    <div className="mm-chip-list">
                                        {cuisines.map((item) => (
                                            <span className="mm-chip mm-chip-mint" key={item}>
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <span className="mm-muted">None specified</span>
                                )}
                            </div>

                            <div className="cdet-pref-block">
                                <span className="cdet-pref-label">Favourite Foods</span>
                                {likes.length ? (
                                    <div className="mm-chip-list">
                                        {likes.map((item) => (
                                            <span className="mm-chip" key={item}>
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <span className="mm-muted">None specified</span>
                                )}
                            </div>

                            <div className="cdet-pref-block">
                                <span className="cdet-pref-label">Disliked Foods</span>
                                {dislikes.length ? (
                                    <div className="mm-chip-list">
                                        {dislikes.map((item) => (
                                            <span className="mm-chip mm-chip-danger" key={item}>
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <span className="mm-muted">None specified</span>
                                )}
                            </div>

                            <div className="cdet-pref-block">
                                <span className="cdet-pref-label">Allergies</span>
                                {allergies.length ? (
                                    <div className="mm-chip-list">
                                        {allergies.map((item) => (
                                            <span className="mm-chip mm-chip-danger" key={item}>
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <span className="mm-muted">None reported</span>
                                )}
                            </div>

                            <div className="cdet-pref-block">
                                <span className="cdet-pref-label">Avoided Ingredients</span>
                                {avoided.length ? (
                                    <div className="mm-chip-list">
                                        {avoided.map((item) => (
                                            <span className="mm-chip mm-chip-danger" key={item}>
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <span className="mm-muted">None specified</span>
                                )}
                            </div>
                        </section>
                    </div>

                    {/* Assigned Meal Plan */}
                    <section className="mm-card">
                        <div className="mm-section-header">
                            <div>
                                <h2 className="mm-section-title">Assigned Meal Plan</h2>
                                {mealPlan && (
                                    <p className="mm-muted" style={{ margin: "2px 0 0" }}>
                                        {mealPlan.start_date} to {mealPlan.end_date} · Target:{" "}
                                        {mealPlan.daily_calorie_target} kcal/day
                                    </p>
                                )}
                            </div>
                            <Link
                                to={`/nutritionist/meal-plans/${customer.user_id}`}
                                className="mm-btn mm-btn-secondary mm-btn-sm"
                            >
                                {mealPlan ? "Edit Plan" : "Create Plan"}
                            </Link>
                        </div>

                        {!mealPlan ? (
                            <EmptyState
                                title="No meal plan assigned yet"
                                description="Create a personalized weekly meal plan using recipes from your library."
                                action={
                                    <Link
                                        to={`/nutritionist/meal-plans/${customer.user_id}`}
                                        className="mm-btn mm-btn-primary mm-btn-sm"
                                    >
                                        Create Meal Plan
                                    </Link>
                                }
                            />
                        ) : planItems.length === 0 ? (
                            <p className="mm-muted" style={{ margin: 0 }}>
                                Plan created ({mealPlan.start_date} → {mealPlan.end_date}), no meal items added yet.
                            </p>
                        ) : (
                            <div className="mm-table-wrap">
                                <table className="mm-table">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Meal Type</th>
                                            <th>Recipe</th>
                                            <th>Calories</th>
                                            <th>Macros (P / C / F)</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {planItems.map((item) => (
                                            <tr key={item.meal_item_id}>
                                                <td>{item.meal_date}</td>
                                                <td>{item.meal_type}</td>
                                                <td>
                                                    <strong>{item.recipe_name}</strong>
                                                </td>
                                                <td>{Math.round(Number(item.planned_calories ?? item.calories))} kcal</td>
                                                <td>
                                                    {Number(item.protein)}g / {Number(item.carbohydrates)}g /{" "}
                                                    {Number(item.fats)}g
                                                </td>
                                                <td>
                                                    <span
                                                        className={`mm-badge ${
                                                            item.is_switched ? "mm-badge-amber" : "mm-badge-mint"
                                                        }`}
                                                    >
                                                        {item.is_switched ? "Switched by Customer" : "Planned"}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </>
            ) : null}
        </AppLayout>
    );
}

export default CustomerDetails;
