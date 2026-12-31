import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import EmptyState from "../components/EmptyState";
import { apiRequest, resolveImageUrl } from "../utils/api";
import "./RecipeDetails.css";

function RecipeDetails() {
    const { recipeId } = useParams();
    const [recipe, setRecipe] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function loadRecipe() {
            try {
                const data = await apiRequest(`/api/recipes/${recipeId}`, {
                    signal: controller.signal
                });
                setRecipe(data.recipe || null);
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message || "Unable to load recipe details.");
                }
            } finally {
                setLoading(false);
            }
        }

        loadRecipe();
        return () => controller.abort();
    }, [recipeId]);

    const ingredients = recipe?.ingredients || [];

    return (
        <AppLayout title="Recipe Details">
            <div className="rd-back-row">
                <Link to="/customer/meal-plan" className="mm-btn mm-btn-ghost mm-btn-sm">
                    ← Back to Weekly Meal Plan
                </Link>
            </div>

            {loading ? (
                <LoadingSpinner message="Loading recipe details..." />
            ) : error || !recipe ? (
                <EmptyState
                    title="Recipe not available"
                    description={
                        error ||
                        "We could not find this recipe or you may not have access to it."
                    }
                    action={
                        <Link to="/customer/meal-plan" className="mm-btn mm-btn-primary mm-btn-sm">
                            Back to Meal Plan
                        </Link>
                    }
                />
            ) : (
                <>
                    <section className="mm-card rd-hero-card">
                        <div className="rd-image-box">
                            <img
                                src={resolveImageUrl(recipe.image_url, recipe.meal_type)}
                                alt={recipe.recipe_name}
                            />
                        </div>
                        <div className="rd-hero-info">
                            <div className="rd-badges">
                                <span className="mm-badge mm-badge-purple">{recipe.meal_type}</span>
                                {recipe.diet_type && (
                                    <span className="mm-badge mm-badge-mint">{recipe.diet_type}</span>
                                )}
                                {recipe.allergens && (
                                    <span className="mm-badge mm-badge-danger">
                                        Allergens: {recipe.allergens}
                                    </span>
                                )}
                            </div>
                            <h1>{recipe.recipe_name}</h1>
                            <p className="rd-description">
                                {recipe.description || "A wholesome, nutritionist-approved meal prepared to fit your dietary goals."}
                            </p>
                            <div className="rd-meta-strip">
                                <div className="rd-meta-item">
                                    <span>Cooking Time</span>
                                    <strong>
                                        {recipe.cooking_time !== null && recipe.cooking_time !== undefined
                                            ? `${recipe.cooking_time} min`
                                            : "—"}
                                    </strong>
                                </div>
                                <div className="rd-meta-item">
                                    <span>Difficulty</span>
                                    <strong>{recipe.difficulty || "—"}</strong>
                                </div>
                                <div className="rd-meta-item">
                                    <span>Cuisine</span>
                                    <strong>{recipe.cuisine || "—"}</strong>
                                </div>
                            </div>
                            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                                <Link to="/customer/switch-meal" className="mm-btn mm-btn-primary">
                                    Explore Alternatives
                                </Link>
                                <Link to="/customer/meal-plan" className="mm-btn mm-btn-outline">
                                    Back to Meal Plan
                                </Link>
                            </div>
                        </div>
                    </section>

                    {/* Nutritional breakdown */}
                    <section className="rd-macros-grid" aria-label="Nutritional information">
                        <div className="rd-macro-card">
                            <strong>{Number(recipe.calories)}</strong>
                            <span>Calories (kcal)</span>
                        </div>
                        <div className="rd-macro-card">
                            <strong>{Number(recipe.protein)} g</strong>
                            <span>Protein</span>
                        </div>
                        <div className="rd-macro-card">
                            <strong>{Number(recipe.carbohydrates)} g</strong>
                            <span>Carbohydrates</span>
                        </div>
                        <div className="rd-macro-card">
                            <strong>{Number(recipe.fats)} g</strong>
                            <span>Fats</span>
                        </div>
                    </section>

                    {/* Ingredients & Instructions */}
                    <div className="rd-content-grid">
                        <section className="mm-card">
                            <div className="mm-section-header">
                                <h2 className="mm-section-title">Ingredients</h2>
                                <span className="mm-badge mm-badge-purple">
                                    {ingredients.length} item{ingredients.length === 1 ? "" : "s"}
                                </span>
                            </div>
                            {ingredients.length === 0 ? (
                                <p className="mm-muted">
                                    No ingredients have been listed for this recipe yet.
                                </p>
                            ) : (
                                <ul className="rd-ingredient-list">
                                    {ingredients.map((item) => (
                                        <li key={item.recipe_ingredient_id}>
                                            <strong>{item.ingredient_name}</strong>
                                            <span>
                                                {item.quantity} {item.unit}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        <section className="mm-card">
                            <div className="mm-section-header">
                                <h2 className="mm-section-title">Cooking Instructions</h2>
                            </div>
                            <p className="rd-instructions">{recipe.instructions}</p>
                        </section>
                    </div>
                </>
            )}
        </AppLayout>
    );
}

export default RecipeDetails;
