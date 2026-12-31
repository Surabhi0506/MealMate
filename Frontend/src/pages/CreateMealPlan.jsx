import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBanner from "../components/StatusBanner";
import EmptyState from "../components/EmptyState";
import ConfirmModal from "../components/ConfirmModal";
import { apiRequest } from "../utils/api";
import "./CreateMealPlan.css";

const MEAL_SLOTS = ["Breakfast", "Lunch", "Snacks", "Dinner"];

function formatDateInput(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function getDateRange(start, end) {
    if (!start || !end) return [];
    const s = new Date(`${start}T00:00:00`);
    const e = new Date(`${end}T00:00:00`);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) return [];
    const days = [];
    const cur = new Date(s);
    while (cur <= e && days.length < 14) {
        days.push(formatDateInput(cur));
        cur.setDate(cur.getDate() + 1);
    }
    return days;
}

function buildItemsMap(items = []) {
    const map = {};
    items.forEach((it) => {
        const slot =
            MEAL_SLOTS.find(
                (s) => s.toLowerCase() === (it.meal_type || "").toLowerCase()
            ) || it.meal_type;
        map[`${it.meal_date}__${slot}`] = String(it.recipe_id);
    });
    return map;
}

function CreateMealPlan() {
    const { customerId: routeCustomerId } = useParams();
    const navigate = useNavigate();

    const today = new Date();
    const weekLater = new Date(today);
    weekLater.setDate(today.getDate() + 6);

    const [customers, setCustomers] = useState([]);
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [selectedCustomer, setSelectedCustomer] = useState(routeCustomerId || "");
    const [editingPlanId, setEditingPlanId] = useState(null);
    const [startDate, setStartDate] = useState(formatDateInput(today));
    const [endDate, setEndDate] = useState(formatDateInput(weekLater));
    const [dailyCalories, setDailyCalories] = useState("1800");
    const [planItems, setPlanItems] = useState({});

    // Load customers + recipes initially
    useEffect(() => {
        const controller = new AbortController();

        async function loadResources() {
            try {
                const [customersRes, recipesRes] = await Promise.all([
                    apiRequest("/api/nutritionist/customers", { signal: controller.signal }),
                    apiRequest("/api/recipes", { signal: controller.signal })
                ]);
                const custList = customersRes.customers || [];
                setCustomers(custList);
                setRecipes(recipesRes.recipes || []);

                const initialCust =
                    routeCustomerId || (custList.length > 0 ? String(custList[0].user_id) : "");
                if (initialCust) {
                    setSelectedCustomer(initialCust);
                    try {
                        const planRes = await apiRequest(
                            `/api/meal-plans/customer/${initialCust}`,
                            { signal: controller.signal }
                        );
                        if (planRes.mealPlan) {
                            setEditingPlanId(planRes.mealPlan.meal_plan_id);
                            setStartDate(planRes.mealPlan.start_date);
                            setEndDate(planRes.mealPlan.end_date);
                            setDailyCalories(String(planRes.mealPlan.daily_calorie_target || 1800));
                            setPlanItems(buildItemsMap(planRes.items || []));
                        }
                    } catch {
                        // Customer may have no plan yet — keep defaults
                    }
                }
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message || "Unable to load customers or recipes.");
                }
            } finally {
                setLoading(false);
            }
        }

        loadResources();
        return () => controller.abort();
    }, [routeCustomerId]);

    const handleCustomerChange = async (e) => {
        const nextCustomerId = e.target.value;
        setSelectedCustomer(nextCustomerId);
        setError("");
        setSuccess("");

        if (!nextCustomerId) return;
        navigate(`/nutritionist/meal-plans/${nextCustomerId}`, { replace: true });

        try {
            const planRes = await apiRequest(`/api/meal-plans/customer/${nextCustomerId}`);
            if (planRes.mealPlan) {
                setEditingPlanId(planRes.mealPlan.meal_plan_id);
                setStartDate(planRes.mealPlan.start_date);
                setEndDate(planRes.mealPlan.end_date);
                setDailyCalories(String(planRes.mealPlan.daily_calorie_target || 1800));
                setPlanItems(buildItemsMap(planRes.items || []));
            } else {
                const d = new Date();
                const w = new Date(d);
                w.setDate(d.getDate() + 6);
                setEditingPlanId(null);
                setStartDate(formatDateInput(d));
                setEndDate(formatDateInput(w));
                setDailyCalories("1800");
                setPlanItems({});
            }
        } catch (err) {
            setError(err.message || "Unable to load customer's existing meal plan.");
        }
    };

    const startFreshPlan = () => {
        const d = new Date();
        const w = new Date(d);
        w.setDate(d.getDate() + 6);
        setEditingPlanId(null);
        setStartDate(formatDateInput(d));
        setEndDate(formatDateInput(w));
        setDailyCalories("1800");
        setPlanItems({});
        setSuccess("");
        setError("");
    };

    const days = useMemo(() => getDateRange(startDate, endDate), [startDate, endDate]);

    const recipeMap = useMemo(() => {
        const map = {};
        recipes.forEach((r) => {
            map[String(r.recipe_id)] = r;
        });
        return map;
    }, [recipes]);

    const handleSlotChange = (dateStr, mealSlot, recipeId) => {
        setPlanItems((prev) => ({
            ...prev,
            [`${dateStr}__${mealSlot}`]: recipeId
        }));
    };

    const getDayCalories = (dateStr) => {
        return MEAL_SLOTS.reduce((sum, slot) => {
            const rid = planItems[`${dateStr}__${slot}`];
            const recipe = rid ? recipeMap[rid] : null;
            return sum + (recipe ? Number(recipe.calories) || 0 : 0);
        }, 0);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!selectedCustomer) {
            setError("Please select an assigned customer.");
            return;
        }
        if (!startDate || !endDate || endDate < startDate) {
            setError("End date must be on or after the start date.");
            return;
        }
        const target = Math.round(Number(dailyCalories));
        if (!Number.isInteger(target) || target <= 0) {
            setError("Daily calorie target must be a positive whole number.");
            return;
        }

        const items = [];
        for (const dateStr of days) {
            for (const slot of MEAL_SLOTS) {
                const rid = planItems[`${dateStr}__${slot}`];
                if (rid) {
                    items.push({
                        recipe_id: Number(rid),
                        meal_date: dateStr,
                        meal_type: slot
                    });
                }
            }
        }

        if (items.length === 0) {
            setError("Please assign at least one recipe to the meal plan before saving.");
            return;
        }

        try {
            setSaving(true);
            if (editingPlanId) {
                const data = await apiRequest(`/api/meal-plans/${editingPlanId}`, {
                    method: "PUT",
                    body: {
                        start_date: startDate,
                        end_date: endDate,
                        daily_calorie_target: target,
                        items
                    }
                });
                setPlanItems(buildItemsMap(data.items || []));
                setSuccess("Meal plan updated successfully!");
            } else {
                const data = await apiRequest("/api/meal-plans", {
                    method: "POST",
                    body: {
                        user_id: Number(selectedCustomer),
                        start_date: startDate,
                        end_date: endDate,
                        daily_calorie_target: target,
                        items
                    }
                });
                setEditingPlanId(data.mealPlan?.meal_plan_id || null);
                setPlanItems(buildItemsMap(data.items || []));
                setSuccess("Meal plan created and assigned successfully!");
            }
        } catch (err) {
            setError(err.message || "Unable to save meal plan.");
        } finally {
            setSaving(false);
        }
    };

    const handleDeletePlan = async () => {
        if (!editingPlanId) return;
        setError("");
        setSuccess("");
        try {
            setDeleting(true);
            await apiRequest(`/api/meal-plans/${editingPlanId}`, {
                method: "DELETE"
            });
            setShowDeleteConfirm(false);
            startFreshPlan();
            setSuccess("Meal plan deleted successfully.");
        } catch (err) {
            setShowDeleteConfirm(false);
            setError(err.message || "Unable to delete meal plan.");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <AppLayout title="Create Meal Plan">
            <div className="mm-page-header">
                <div>
                    <h1 className="mm-page-title">
                        {editingPlanId ? "Edit Weekly Meal Plan" : "Create Weekly Meal Plan"}
                    </h1>
                    <p className="mm-page-subtitle">
                        Choose an assigned customer, plan dates, calorie target, and assign recipes from your library.
                    </p>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    {editingPlanId && (
                        <>
                            <button
                                type="button"
                                className="mm-btn mm-btn-secondary"
                                onClick={startFreshPlan}
                            >
                                + New Plan
                            </button>
                            <button
                                type="button"
                                className="mm-btn mm-btn-danger"
                                onClick={() => setShowDeleteConfirm(true)}
                            >
                                Delete Plan
                            </button>
                        </>
                    )}
                    <Link to="/nutritionist/customers" className="mm-btn mm-btn-outline">
                        ← Back to Customers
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

            {loading ? (
                <LoadingSpinner message="Loading customers and recipe library..." />
            ) : customers.length === 0 ? (
                <EmptyState
                    title="No assigned customers found"
                    description="At least one assigned customer is required before you can build a meal plan."
                    action={
                        <Link to="/nutritionist/customers" className="mm-btn mm-btn-primary mm-btn-sm">
                            Go to My Customers
                        </Link>
                    }
                />
            ) : (
                <form onSubmit={handleSave}>
                    {/* Configuration */}
                    <section className="mm-card cmp-config-card">
                        <div className="mm-section-header">
                            <h2 className="mm-section-title">
                                {editingPlanId ? `Editing Plan #${editingPlanId}` : "New Plan Details"}
                            </h2>
                            {editingPlanId && (
                                <span className="mm-badge mm-badge-mint">Existing Plan Loaded</span>
                            )}
                        </div>
                        <div className="cmp-config-grid">
                            <div className="mm-form-group">
                                <label className="mm-label" htmlFor="cmp-customer">
                                    Assigned Customer <span className="mm-required">*</span>
                                </label>
                                <select
                                    id="cmp-customer"
                                    className="mm-select"
                                    value={selectedCustomer}
                                    onChange={handleCustomerChange}
                                    required
                                >
                                    {customers.map((c) => (
                                        <option key={c.user_id} value={c.user_id}>
                                            {c.name} ({c.diet_type || "No diet set"})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="mm-form-group">
                                <label className="mm-label" htmlFor="cmp-start">
                                    Start Date <span className="mm-required">*</span>
                                </label>
                                <input
                                    id="cmp-start"
                                    type="date"
                                    className="mm-input"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="mm-form-group">
                                <label className="mm-label" htmlFor="cmp-end">
                                    End Date <span className="mm-required">*</span>
                                </label>
                                <input
                                    id="cmp-end"
                                    type="date"
                                    className="mm-input"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="mm-form-group">
                                <label className="mm-label" htmlFor="cmp-kcal">
                                    Daily Calorie Target <span className="mm-required">*</span>
                                </label>
                                <input
                                    id="cmp-kcal"
                                    type="number"
                                    min="500"
                                    className="mm-input"
                                    value={dailyCalories}
                                    onChange={(e) => setDailyCalories(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                    </section>

                    {recipes.length === 0 ? (
                        <EmptyState
                            title="Your recipe library is empty"
                            description="Add recipes in Manage Recipes first so you can assign them to meal slots."
                            action={
                                <Link to="/nutritionist/recipes" className="mm-btn mm-btn-primary mm-btn-sm">
                                    Add Recipes
                                </Link>
                            }
                        />
                    ) : days.length === 0 ? (
                        <StatusBanner
                            type="error"
                            message="Select a valid date range where the end date is on or after the start date."
                        />
                    ) : (
                        days.map((dateStr, idx) => {
                            const dayTotal = getDayCalories(dateStr);
                            const targetNum = Number(dailyCalories) || 0;
                            const overTarget = targetNum > 0 && dayTotal > targetNum;
                            return (
                                <section className="mm-card cmp-day-card" key={dateStr}>
                                    <div className="cmp-day-header">
                                        <div>
                                            <h3 className="mm-section-title">
                                                Day {idx + 1} · {dateStr}
                                            </h3>
                                        </div>
                                        <span
                                            className={`mm-badge ${
                                                overTarget ? "mm-badge-danger" : "mm-badge-mint"
                                            }`}
                                        >
                                            Planned: {Math.round(dayTotal)} / {targetNum || "—"} kcal
                                        </span>
                                    </div>

                                    <div className="cmp-slots-grid">
                                        {MEAL_SLOTS.map((slot) => {
                                            const key = `${dateStr}__${slot}`;
                                            const chosenId = planItems[key] || "";
                                            const chosen = chosenId ? recipeMap[chosenId] : null;
                                            return (
                                                <div className="cmp-slot" key={slot}>
                                                    <label htmlFor={key}>{slot}</label>
                                                    <select
                                                        id={key}
                                                        className="mm-select"
                                                        value={chosenId}
                                                        onChange={(e) =>
                                                            handleSlotChange(dateStr, slot, e.target.value)
                                                        }
                                                    >
                                                        <option value="">— Select recipe —</option>
                                                        {recipes.map((r) => (
                                                            <option key={r.recipe_id} value={r.recipe_id}>
                                                                {r.recipe_name} ({Number(r.calories)} kcal)
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <small>
                                                        {chosen
                                                            ? `${Number(chosen.calories)} kcal · P:${Number(chosen.protein)}g C:${Number(chosen.carbohydrates)}g F:${Number(chosen.fats)}g`
                                                            : "No recipe assigned"}
                                                    </small>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </section>
                            );
                        })
                    )}

                    <div className="cmp-footer">
                        <Link to="/nutritionist/dashboard" className="mm-btn mm-btn-outline">
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            className="mm-btn mm-btn-primary"
                            disabled={saving || recipes.length === 0 || days.length === 0}
                        >
                            {saving
                                ? "Saving..."
                                : editingPlanId
                                ? "Update Meal Plan"
                                : "Save Meal Plan"}
                        </button>
                    </div>
                </form>
            )}

            <ConfirmModal
                open={showDeleteConfirm}
                title="Delete this meal plan?"
                message="This will remove the meal plan and all scheduled meals for this customer. This action cannot be undone."
                confirmLabel="Delete Plan"
                variant="danger"
                loading={deleting}
                onConfirm={handleDeletePlan}
                onCancel={() => setShowDeleteConfirm(false)}
            />
        </AppLayout>
    );
}

export default CreateMealPlan;
