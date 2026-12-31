import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBanner from "../components/StatusBanner";
import EmptyState from "../components/EmptyState";
import { apiRequest, resolveImageUrl } from "../utils/api";
import "./SwitchMeal.css";

function SwitchMeal() {
    const { mealItemId } = useParams();
    const navigate = useNavigate();

    const [planItems, setPlanItems] = useState([]);
    const [selectedItemId, setSelectedItemId] = useState(mealItemId || "");
    const [currentItem, setCurrentItem] = useState(null);
    const [alternatives, setAlternatives] = useState([]);

    const [mealTypeFilter, setMealTypeFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [switchingId, setSwitchingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Load meal item (or customer's meal plan items to choose one) + alternatives
    useEffect(() => {
        const controller = new AbortController();

        async function loadInitial() {
            try {
                const planRes = await apiRequest("/api/meal-plans/my-plan", {
                    signal: controller.signal
                });
                const list = planRes.items || [];
                setPlanItems(list);

                let activeItem = null;
                if (mealItemId) {
                    const itemRes = await apiRequest(`/api/meal-plans/items/${mealItemId}`, {
                        signal: controller.signal
                    });
                    activeItem = itemRes.item;
                    setSelectedItemId(String(activeItem.meal_item_id));
                } else if (list.length > 0) {
                    activeItem = list[0];
                    setSelectedItemId(String(list[0].meal_item_id));
                }

                setCurrentItem(activeItem);
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message || "Unable to load meal information.");
                }
            } finally {
                setLoading(false);
            }
        }

        loadInitial();
        return () => controller.abort();
    }, [mealItemId]);

    // Fetch matching alternative recipes whenever filters or current item change
    useEffect(() => {
        const controller = new AbortController();

        async function loadAlternatives() {
            try {
                const params = new URLSearchParams();
                if (mealTypeFilter && mealTypeFilter !== "all") {
                    params.set("meal_type", mealTypeFilter);
                }
                if (searchQuery.trim()) {
                    params.set("search", searchQuery.trim());
                }
                if (currentItem?.recipe_id) {
                    params.set("exclude_recipe_id", String(currentItem.recipe_id));
                }
                const query = params.toString() ? `?${params.toString()}` : "";
                const res = await apiRequest(`/api/recipes/alternatives${query}`, {
                    signal: controller.signal
                });
                setAlternatives(res.recipes || []);
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message || "Unable to load alternative recipes.");
                }
            }
        }

        loadAlternatives();
        return () => controller.abort();
    }, [mealTypeFilter, searchQuery, currentItem?.recipe_id]);

    const handlePickItem = (e) => {
        const nextId = e.target.value;
        setSelectedItemId(nextId);
        setSuccess("");
        const found = planItems.find((i) => String(i.meal_item_id) === nextId) || null;
        setCurrentItem(found);
        if (nextId) {
            navigate(`/customer/switch-meal/${nextId}`, { replace: true });
        }
    };

    const handleSwitch = async (recipe) => {
        if (!currentItem) {
            setError("Please select a planned meal slot first.");
            return;
        }
        setError("");
        setSuccess("");
        try {
            setSwitchingId(recipe.recipe_id);
            const data = await apiRequest(
                `/api/meal-plans/items/${currentItem.meal_item_id}/switch`,
                {
                    method: "PUT",
                    body: { new_recipe_id: recipe.recipe_id }
                }
            );
            setCurrentItem((prev) => ({ ...prev, ...data.item }));
            setPlanItems((prev) =>
                prev.map((it) =>
                    it.meal_item_id === currentItem.meal_item_id
                        ? { ...it, ...data.item }
                        : it
                )
            );
            setSuccess(data.message || `Switched meal to ${recipe.recipe_name}!`);
        } catch (err) {
            setError(err.message || "Unable to switch meal.");
        } finally {
            setSwitchingId(null);
        }
    };

    return (
        <AppLayout title="Switch Meal">
            <div className="mm-page-header">
                <div>
                    <h1 className="mm-page-title">Switch a Planned Meal</h1>
                    <p className="mm-page-subtitle">
                        Compare nutritional alternatives from your nutritionist and swap a scheduled meal.
                    </p>
                </div>
                <Link to="/customer/meal-plan" className="mm-btn mm-btn-outline">
                    ← Back to Weekly Plan
                </Link>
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
                <LoadingSpinner message="Loading planned meals..." />
            ) : !currentItem ? (
                <EmptyState
                    title="No planned meals available to switch"
                    description="Once your nutritionist assigns a weekly meal plan, you can select any meal slot here and replace it with an alternative recipe."
                    action={
                        <Link to="/customer/dashboard" className="mm-btn mm-btn-primary mm-btn-sm">
                            Back to Dashboard
                        </Link>
                    }
                />
            ) : (
                <>
                    {/* Selector when multiple plan items exist */}
                    {planItems.length > 1 && (
                        <section className="mm-card" style={{ marginBottom: 18 }}>
                            <div className="mm-form-group">
                                <label className="mm-label" htmlFor="sm-select-slot">
                                    Choose Meal Slot to Replace
                                </label>
                                <select
                                    id="sm-select-slot"
                                    className="mm-select"
                                    value={selectedItemId}
                                    onChange={handlePickItem}
                                >
                                    {planItems.map((it) => (
                                        <option key={it.meal_item_id} value={it.meal_item_id}>
                                            {it.meal_date} · {it.meal_type} — {it.recipe_name} (
                                            {Math.round(Number(it.planned_calories ?? it.calories))} kcal)
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </section>
                    )}

                    {/* Currently Selected Meal */}
                    <section className="mm-card sm-current-card">
                        <img
                            src={resolveImageUrl(currentItem.image_url, currentItem.meal_type)}
                            alt={currentItem.recipe_name}
                            className="sm-current-thumb"
                        />
                        <div className="sm-current-info">
                            <span className="mm-badge mm-badge-purple">
                                {currentItem.meal_date} · {currentItem.meal_type}
                                {currentItem.is_switched ? " · Switched" : ""}
                            </span>
                            <h2>{currentItem.recipe_name}</h2>
                            <p>
                                {Math.round(Number(currentItem.planned_calories ?? currentItem.calories))} kcal ·
                                Protein {Number(currentItem.protein)}g · Carbs{" "}
                                {Number(currentItem.carbohydrates)}g · Fats {Number(currentItem.fats)}g
                            </p>
                        </div>
                        <Link
                            to={`/customer/recipes/${currentItem.recipe_id}`}
                            className="mm-btn mm-btn-secondary mm-btn-sm"
                        >
                            View Recipe
                        </Link>
                    </section>

                    {/* Alternatives */}
                    <section className="mm-card">
                        <div className="mm-section-header">
                            <h2 className="mm-section-title">Alternative Recipes</h2>
                            <span className="mm-muted">
                                {alternatives.length} option{alternatives.length === 1 ? "" : "s"}
                            </span>
                        </div>

                        <div className="sm-filter-bar">
                            <input
                                type="text"
                                className="mm-input"
                                placeholder="Search alternative recipes..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <select
                                className="mm-select"
                                value={mealTypeFilter}
                                onChange={(e) => setMealTypeFilter(e.target.value)}
                            >
                                <option value="all">All Meal Types</option>
                                <option value="Breakfast">Breakfast</option>
                                <option value="Lunch">Lunch</option>
                                <option value="Snacks">Snacks</option>
                                <option value="Dinner">Dinner</option>
                            </select>
                        </div>

                        {alternatives.length === 0 ? (
                            <div className="sm-alt-placeholder">
                                <EmptyState
                                    title="No matching alternative recipes"
                                    description="Your nutritionist hasn't added other recipes matching these filters yet."
                                />
                            </div>
                        ) : (
                            <div className="sm-alt-grid">
                                {alternatives.map((recipe) => (
                                    <article className="mm-card mm-card-interactive" key={recipe.recipe_id} style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                                        <img
                                            src={resolveImageUrl(recipe.image_url, recipe.meal_type)}
                                            alt={recipe.recipe_name}
                                            style={{ width: "100%", height: 140, objectFit: "cover", display: "block" }}
                                        />
                                        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                                <span className="mm-badge mm-badge-purple">{recipe.meal_type}</span>
                                                {recipe.diet_type && (
                                                    <span className="mm-badge mm-badge-mint">{recipe.diet_type}</span>
                                                )}
                                            </div>
                                            <h3 style={{ margin: 0, fontSize: "1rem" }}>{recipe.recipe_name}</h3>
                                            <p className="mm-muted" style={{ margin: 0 }}>
                                                {Number(recipe.calories)} kcal · P:{Number(recipe.protein)}g C:
                                                {Number(recipe.carbohydrates)}g F:{Number(recipe.fats)}g
                                            </p>
                                            <div style={{ display: "flex", gap: 8, marginTop: "auto", paddingTop: 10 }}>
                                                <Link
                                                    to={`/customer/recipes/${recipe.recipe_id}`}
                                                    className="mm-btn mm-btn-outline mm-btn-sm"
                                                >
                                                    Details
                                                </Link>
                                                <button
                                                    type="button"
                                                    className="mm-btn mm-btn-primary mm-btn-sm"
                                                    onClick={() => handleSwitch(recipe)}
                                                    disabled={switchingId === recipe.recipe_id}
                                                >
                                                    {switchingId === recipe.recipe_id
                                                        ? "Switching..."
                                                        : "Select Meal"}
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </>
            )}
        </AppLayout>
    );
}

export default SwitchMeal;
