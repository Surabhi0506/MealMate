import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBanner from "../components/StatusBanner";
import EmptyState from "../components/EmptyState";
import { apiRequest, resolveImageUrl } from "../utils/api";
import "./WeeklyMealPlan.css";

function getDatesInRange(startDate, endDate) {
    if (!startDate || !endDate) return [];
    const list = [];
    const cur = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T00:00:00`);
    if (Number.isNaN(cur.getTime()) || Number.isNaN(end.getTime())) return [];
    while (cur <= end && list.length < 14) {
        const y = cur.getFullYear();
        const m = String(cur.getMonth() + 1).padStart(2, "0");
        const d = String(cur.getDate()).padStart(2, "0");
        list.push(`${y}-${m}-${d}`);
        cur.setDate(cur.getDate() + 1);
    }
    return list;
}

function formatWeekday(dateStr) {
    const d = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { weekday: "long" });
}

function formatShortDate(dateStr) {
    const d = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function WeeklyMealPlan() {
    const [mealPlan, setMealPlan] = useState(null);
    const [items, setItems] = useState([]);
    const [allPlans, setAllPlans] = useState([]);
    const [selectedDate, setSelectedDate] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadPlan = async (planId) => {
        try {
            setLoading(true);
            setError("");
            const query = planId ? `?meal_plan_id=${planId}` : "";
            const data = await apiRequest(`/api/meal-plans/my-plan${query}`);
            setMealPlan(data.mealPlan || null);
            setItems(data.items || []);
            setAllPlans(data.allPlans || []);
            if (data.mealPlan) {
                const dates = getDatesInRange(data.mealPlan.start_date, data.mealPlan.end_date);
                setSelectedDate(dates[0] || "");
            } else {
                setSelectedDate("");
            }
        } catch (err) {
            setError(err.message || "Unable to load your weekly meal plan.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const controller = new AbortController();

        async function fetchInitial() {
            try {
                const data = await apiRequest("/api/meal-plans/my-plan", {
                    signal: controller.signal
                });
                setMealPlan(data.mealPlan || null);
                setItems(data.items || []);
                setAllPlans(data.allPlans || []);
                if (data.mealPlan) {
                    const dates = getDatesInRange(
                        data.mealPlan.start_date,
                        data.mealPlan.end_date
                    );
                    setSelectedDate(dates[0] || "");
                }
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message || "Unable to load your weekly meal plan.");
                }
            } finally {
                setLoading(false);
            }
        }

        fetchInitial();
        return () => controller.abort();
    }, []);

    const dates = useMemo(() => {
        if (!mealPlan) return [];
        const range = getDatesInRange(mealPlan.start_date, mealPlan.end_date);
        const itemDates = items.map((i) => i.meal_date);
        return Array.from(new Set([...range, ...itemDates])).sort();
    }, [mealPlan, items]);

    const activeDay = selectedDate || dates[0] || "";
    const dayMeals = useMemo(
        () => items.filter((item) => item.meal_date === activeDay),
        [items, activeDay]
    );
    const dayCalories = useMemo(
        () =>
            Math.round(
                dayMeals.reduce(
                    (sum, m) => sum + (Number(m.planned_calories ?? m.calories) || 0),
                    0
                )
            ),
        [dayMeals]
    );

    return (
        <AppLayout title="Weekly Meal Plan">
            <div className="mm-page-header">
                <div>
                    <h1 className="mm-page-title">Weekly Meal Plan</h1>
                    <p className="mm-page-subtitle">
                        {mealPlan
                            ? `${mealPlan.start_date} to ${mealPlan.end_date} · Daily target: ${mealPlan.daily_calorie_target} kcal`
                            : "Organised 7-day meal schedule across breakfast, lunch, snacks, and dinner."}
                    </p>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                    {allPlans.length > 1 && (
                        <select
                            className="mm-select"
                            style={{ width: "auto" }}
                            value={mealPlan?.meal_plan_id || ""}
                            onChange={(e) => loadPlan(e.target.value)}
                            aria-label="Select meal plan"
                        >
                            {allPlans.map((p) => (
                                <option key={p.meal_plan_id} value={p.meal_plan_id}>
                                    {p.start_date} → {p.end_date}
                                    {p.is_active ? " (Active)" : ""}
                                </option>
                            ))}
                        </select>
                    )}
                    <Link to="/customer/switch-meal" className="mm-btn mm-btn-secondary">
                        Switch a Meal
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

            {loading ? (
                <LoadingSpinner message="Loading your weekly meal plan..." />
            ) : !mealPlan ? (
                <EmptyState
                    title="No weekly meal plan assigned yet"
                    description="Your nutritionist has not created a meal plan for your account yet. Once they assign one, all seven days of meals will appear here."
                    action={
                        <Link to="/customer/nutritionist" className="mm-btn mm-btn-primary mm-btn-sm">
                            View My Nutritionist
                        </Link>
                    }
                />
            ) : (
                <>
                    {/* Day selector */}
                    <div className="wm-day-tabs" role="tablist" aria-label="Select day">
                        {dates.map((dateStr) => (
                            <button
                                key={dateStr}
                                type="button"
                                role="tab"
                                aria-selected={activeDay === dateStr}
                                className={`wm-day-tab ${activeDay === dateStr ? "active" : ""}`}
                                onClick={() => setSelectedDate(dateStr)}
                            >
                                {formatWeekday(dateStr)}
                                <small>{formatShortDate(dateStr)}</small>
                            </button>
                        ))}
                    </div>

                    <div className="mm-section-header">
                        <h2 className="mm-section-title">
                            {formatWeekday(activeDay)} · {formatShortDate(activeDay)}
                        </h2>
                        <span
                            className={`mm-badge ${
                                mealPlan.daily_calorie_target && dayCalories > mealPlan.daily_calorie_target
                                    ? "mm-badge-danger"
                                    : "mm-badge-mint"
                            }`}
                        >
                            {dayCalories} / {mealPlan.daily_calorie_target} kcal
                        </span>
                    </div>

                    {/* Active day meal cards */}
                    {dayMeals.length === 0 ? (
                        <EmptyState
                            title="No meals scheduled for this day"
                            description="Choose another day tab above to view the rest of your meal plan."
                        />
                    ) : (
                        <section className="wm-meals-grid" aria-label={`${activeDay} meals`}>
                            {dayMeals.map((meal) => (
                                <article className="wm-meal-card" key={meal.meal_item_id}>
                                    <div className="wm-meal-img-wrap">
                                        <img
                                            src={resolveImageUrl(meal.image_url, meal.meal_type)}
                                            alt={meal.recipe_name}
                                        />
                                        <span className="wm-meal-type-tag">
                                            {meal.meal_type}
                                            {meal.is_switched ? " · Switched" : ""}
                                        </span>
                                    </div>
                                    <div className="wm-meal-body">
                                        <h3>{meal.recipe_name}</h3>
                                        <p>
                                            {meal.description ||
                                                `Protein ${Number(meal.protein)}g · Carbs ${Number(meal.carbohydrates)}g · Fats ${Number(meal.fats)}g`}
                                        </p>
                                        <div className="wm-meal-meta">
                                            <span className="wm-kcal">
                                                {Math.round(Number(meal.planned_calories ?? meal.calories))} kcal
                                            </span>
                                            <div className="wm-meal-actions">
                                                <Link
                                                    to={`/customer/recipes/${meal.recipe_id}`}
                                                    className="mm-btn mm-btn-outline mm-btn-sm"
                                                >
                                                    Recipe Details
                                                </Link>
                                                <Link
                                                    to={`/customer/switch-meal/${meal.meal_item_id}`}
                                                    className="mm-btn mm-btn-secondary mm-btn-sm"
                                                >
                                                    Switch Meal
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </section>
                    )}

                    {/* Full Plan Overview Table */}
                    <section className="mm-card wm-overview-table-card">
                        <div className="mm-section-header">
                            <h2 className="mm-section-title">Full Plan Overview</h2>
                            <span className="mm-badge mm-badge-purple">
                                {items.length} meal{items.length === 1 ? "" : "s"} total
                            </span>
                        </div>
                        <div className="mm-table-wrap">
                            <table className="mm-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Meal Type</th>
                                        <th>Recipe</th>
                                        <th>Calories</th>
                                        <th>Status</th>
                                        <th style={{ textAlign: "right" }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((item) => (
                                        <tr key={item.meal_item_id}>
                                            <td>{item.meal_date}</td>
                                            <td>{item.meal_type}</td>
                                            <td>
                                                <strong>{item.recipe_name}</strong>
                                            </td>
                                            <td>{Math.round(Number(item.planned_calories ?? item.calories))} kcal</td>
                                            <td>
                                                <span
                                                    className={`mm-badge ${
                                                        item.is_switched ? "mm-badge-amber" : "mm-badge-mint"
                                                    }`}
                                                >
                                                    {item.is_switched ? "Switched" : "Planned"}
                                                </span>
                                            </td>
                                            <td style={{ textAlign: "right" }}>
                                                <Link
                                                    to={`/customer/recipes/${item.recipe_id}`}
                                                    className="mm-btn mm-btn-ghost mm-btn-sm"
                                                >
                                                    View
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </>
            )}
        </AppLayout>
    );
}

export default WeeklyMealPlan;
