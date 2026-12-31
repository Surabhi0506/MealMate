import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBanner from "../components/StatusBanner";
import EmptyState from "../components/EmptyState";
import ConfirmModal from "../components/ConfirmModal";
import { apiRequest, resolveImageUrl } from "../utils/api";
import "./ManageRecipes.css";

const EMPTY_FORM = {
    recipe_name: "",
    description: "",
    instructions: "",
    calories: "",
    protein: "",
    carbohydrates: "",
    fats: "",
    meal_type: "Breakfast",
    diet_type: "Vegetarian",
    allergens: "",
    cuisine: "",
    cooking_time: "",
    difficulty: "Easy",
    image_url: ""
};

function ManageRecipes() {
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");
    const [mealFilter, setMealFilter] = useState("all");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchInitialRecipes() {
            try {
                const data = await apiRequest("/api/recipes", {
                    signal: controller.signal
                });
                setRecipes(data.recipes || []);
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message || "Unable to fetch recipes.");
                }
            } finally {
                setLoading(false);
            }
        }

        fetchInitialRecipes();
        return () => controller.abort();
    }, []);

    const filteredRecipes = useMemo(() => {
        const q = search.trim().toLowerCase();
        return recipes.filter((r) => {
            const matchText =
                !q ||
                (r.recipe_name || "").toLowerCase().includes(q) ||
                (r.cuisine || "").toLowerCase().includes(q) ||
                (r.diet_type || "").toLowerCase().includes(q);
            const matchMeal =
                mealFilter === "all" ||
                (r.meal_type || "").toLowerCase() === mealFilter.toLowerCase();
            return matchText && matchMeal;
        });
    }, [recipes, search, mealFilter]);

    const openAddForm = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    const openEditForm = (recipe) => {
        setEditingId(recipe.recipe_id);
        setForm({
            recipe_name: recipe.recipe_name || "",
            description: recipe.description || "",
            instructions: recipe.instructions || "",
            calories: recipe.calories ?? "",
            protein: recipe.protein ?? "",
            carbohydrates: recipe.carbohydrates ?? "",
            fats: recipe.fats ?? "",
            meal_type: recipe.meal_type || "Breakfast",
            diet_type: recipe.diet_type || "",
            allergens: recipe.allergens || "",
            cuisine: recipe.cuisine || "",
            cooking_time: recipe.cooking_time ?? "",
            difficulty: recipe.difficulty || "Easy",
            image_url: recipe.image_url || ""
        });
        setShowForm(true);
        setError("");
        setSuccess("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleImageFile = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        setError("");
        const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
        if (!allowed.includes(file.type)) {
            setError("Please choose a JPEG, PNG, WebP, or GIF image.");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must be 5 MB or smaller.");
            return;
        }

        const reader = new FileReader();
        reader.onload = async () => {
            try {
                setUploadingImage(true);
                const data = await apiRequest("/api/uploads/image", {
                    method: "POST",
                    body: { dataUrl: reader.result, fileName: file.name }
                });
                setForm((prev) => ({ ...prev, image_url: data.image_url }));
                setSuccess("Image uploaded! Click Save/Update Recipe to apply.");
            } catch (err) {
                setError(err.message || "Unable to upload image.");
            } finally {
                setUploadingImage(false);
            }
        };
        reader.onerror = () => {
            setError("Unable to read the selected image file.");
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!form.recipe_name.trim() || !form.instructions.trim() || !form.meal_type) {
            setError("Recipe name, instructions, and meal type are required.");
            return;
        }

        const nums = [form.calories, form.protein, form.carbohydrates, form.fats];
        if (nums.some((v) => v === "" || !Number.isFinite(Number(v)) || Number(v) < 0)) {
            setError("Calories, protein, carbohydrates, and fats must be valid non-negative numbers.");
            return;
        }

        if (
            form.cooking_time !== "" &&
            (!Number.isFinite(Number(form.cooking_time)) || Number(form.cooking_time) < 0)
        ) {
            setError("Cooking time must be a valid non-negative number.");
            return;
        }

        const payload = {
            recipe_name: form.recipe_name.trim(),
            description: form.description.trim() || null,
            instructions: form.instructions.trim(),
            calories: Number(form.calories),
            protein: Number(form.protein),
            carbohydrates: Number(form.carbohydrates),
            fats: Number(form.fats),
            meal_type: form.meal_type,
            diet_type: form.diet_type || null,
            allergens: form.allergens.trim() || null,
            cuisine: form.cuisine.trim() || null,
            cooking_time: form.cooking_time === "" ? null : Number(form.cooking_time),
            difficulty: form.difficulty || null,
            image_url: form.image_url.trim()
        };

        try {
            setSaving(true);
            if (editingId) {
                const data = await apiRequest(`/api/recipes/${editingId}`, {
                    method: "PUT",
                    body: payload
                });
                setRecipes((prev) =>
                    prev.map((r) => (r.recipe_id === editingId ? data.recipe : r))
                );
                setSuccess("Recipe updated successfully!");
            } else {
                const data = await apiRequest("/api/recipes", {
                    method: "POST",
                    body: payload
                });
                setRecipes((prev) => [data.recipe, ...prev]);
                setSuccess("Recipe added successfully!");
            }
            setShowForm(false);
            setEditingId(null);
            setForm(EMPTY_FORM);
        } catch (err) {
            setError(err.message || "Unable to save recipe.");
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setError("");
        setSuccess("");
        try {
            setDeleting(true);
            await apiRequest(`/api/recipes/${deleteTarget.recipe_id}`, {
                method: "DELETE"
            });
            setRecipes((prev) =>
                prev.filter((r) => r.recipe_id !== deleteTarget.recipe_id)
            );
            setSuccess(`Deleted "${deleteTarget.recipe_name}".`);
            setDeleteTarget(null);
        } catch (err) {
            setDeleteTarget(null);
            setError(
                err.message ||
                    "Unable to delete recipe. If it has linked ingredients, remove those ingredients first."
            );
        } finally {
            setDeleting(false);
        }
    };

    return (
        <AppLayout title="Manage Recipes">
            <div className="mm-page-header">
                <div>
                    <h1 className="mm-page-title">Manage Recipes</h1>
                    <p className="mm-page-subtitle">
                        Create, edit, and organize recipes with nutritional macros for your meal plans.
                    </p>
                </div>
                <button
                    type="button"
                    className="mm-btn mm-btn-primary"
                    onClick={openAddForm}
                >
                    + Add New Recipe
                </button>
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

            {/* Add / Edit Form */}
            {showForm && (
                <section className="mm-card mr-form-card">
                    <div className="mm-section-header">
                        <h2 className="mm-section-title">
                            {editingId ? "Edit Recipe" : "Add New Recipe"}
                        </h2>
                        <button
                            type="button"
                            className="mm-btn mm-btn-ghost mm-btn-sm"
                            onClick={() => {
                                setShowForm(false);
                                setEditingId(null);
                            }}
                        >
                            Close
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="mm-form-grid">
                            <div className="mm-form-group mm-span-2">
                                <label className="mm-label" htmlFor="r-name">
                                    Recipe Name <span className="mm-required">*</span>
                                </label>
                                <input
                                    id="r-name"
                                    name="recipe_name"
                                    type="text"
                                    className="mm-input"
                                    placeholder="e.g., Quinoa Vegetable Bowl"
                                    value={form.recipe_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mm-form-group mm-span-2">
                                <label className="mm-label" htmlFor="r-desc">
                                    Description
                                </label>
                                <textarea
                                    id="r-desc"
                                    name="description"
                                    className="mm-textarea"
                                    rows="2"
                                    placeholder="Short overview of this dish and its benefits..."
                                    value={form.description}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="mm-form-group">
                                <label className="mm-label" htmlFor="r-meal-type">
                                    Meal Type <span className="mm-required">*</span>
                                </label>
                                <select
                                    id="r-meal-type"
                                    name="meal_type"
                                    className="mm-select"
                                    value={form.meal_type}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="Breakfast">Breakfast</option>
                                    <option value="Lunch">Lunch</option>
                                    <option value="Snacks">Snacks</option>
                                    <option value="Dinner">Dinner</option>
                                </select>
                            </div>

                            <div className="mm-form-group">
                                <label className="mm-label" htmlFor="r-diet">
                                    Dietary Category
                                </label>
                                <select
                                    id="r-diet"
                                    name="diet_type"
                                    className="mm-select"
                                    value={form.diet_type}
                                    onChange={handleChange}
                                >
                                    <option value="">Unspecified</option>
                                    <option value="Vegetarian">Vegetarian</option>
                                    <option value="Vegan">Vegan</option>
                                    <option value="Eggetarian">Eggetarian</option>
                                    <option value="Non-Vegetarian">Non-Vegetarian</option>
                                </select>
                            </div>

                            <div className="mm-form-group">
                                <label className="mm-label" htmlFor="r-cuisine">
                                    Cuisine
                                </label>
                                <input
                                    id="r-cuisine"
                                    name="cuisine"
                                    type="text"
                                    className="mm-input"
                                    placeholder="e.g., Indian, Mediterranean"
                                    value={form.cuisine}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="mm-form-group">
                                <label className="mm-label" htmlFor="r-time">
                                    Cooking Time (minutes)
                                </label>
                                <input
                                    id="r-time"
                                    name="cooking_time"
                                    type="number"
                                    min="0"
                                    className="mm-input"
                                    placeholder="e.g., 25"
                                    value={form.cooking_time}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="mm-form-group">
                                <label className="mm-label" htmlFor="r-difficulty">
                                    Difficulty
                                </label>
                                <select
                                    id="r-difficulty"
                                    name="difficulty"
                                    className="mm-select"
                                    value={form.difficulty}
                                    onChange={handleChange}
                                >
                                    <option value="Easy">Easy</option>
                                    <option value="Medium">Medium</option>
                                    <option value="Hard">Hard</option>
                                </select>
                            </div>

                            <div className="mm-form-group">
                                <label className="mm-label" htmlFor="r-calories">
                                    Calories (kcal) <span className="mm-required">*</span>
                                </label>
                                <input
                                    id="r-calories"
                                    name="calories"
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    className="mm-input"
                                    value={form.calories}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mm-form-group">
                                <label className="mm-label" htmlFor="r-protein">
                                    Protein (g) <span className="mm-required">*</span>
                                </label>
                                <input
                                    id="r-protein"
                                    name="protein"
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    className="mm-input"
                                    value={form.protein}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mm-form-group">
                                <label className="mm-label" htmlFor="r-carbs">
                                    Carbohydrates (g) <span className="mm-required">*</span>
                                </label>
                                <input
                                    id="r-carbs"
                                    name="carbohydrates"
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    className="mm-input"
                                    value={form.carbohydrates}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mm-form-group">
                                <label className="mm-label" htmlFor="r-fats">
                                    Fats (g) <span className="mm-required">*</span>
                                </label>
                                <input
                                    id="r-fats"
                                    name="fats"
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    className="mm-input"
                                    value={form.fats}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mm-form-group mm-span-2">
                                <label className="mm-label">Recipe Image</label>
                                <div className="mr-image-picker">
                                    <div className="mr-image-preview">
                                        <img
                                            src={resolveImageUrl(form.image_url, form.meal_type)}
                                            alt="Recipe preview"
                                        />
                                    </div>
                                    <div className="mr-image-controls">
                                        <div className="mr-upload-row">
                                            <label className="mm-btn mm-btn-secondary mm-btn-sm">
                                                <input
                                                    type="file"
                                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                                    className="mr-file-input"
                                                    onChange={handleImageFile}
                                                    disabled={uploadingImage}
                                                />
                                                {uploadingImage ? "Uploading..." : "Upload Image"}
                                            </label>
                                            {form.image_url && (
                                                <button
                                                    type="button"
                                                    className="mm-btn mm-btn-outline mm-btn-sm"
                                                    onClick={() =>
                                                        setForm((prev) => ({ ...prev, image_url: "" }))
                                                    }
                                                >
                                                    Remove Image
                                                </button>
                                            )}
                                        </div>
                                        <input
                                            name="image_url"
                                            type="text"
                                            className="mm-input"
                                            placeholder="Or paste an image URL (https://...)"
                                            value={form.image_url}
                                            onChange={handleChange}
                                        />
                                        <span className="mm-hint">
                                            Upload a JPEG, PNG, WebP, or GIF (max 5 MB), or paste any image link.
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="mm-form-group mm-span-2">
                                <label className="mm-label" htmlFor="r-instructions">
                                    Cooking Instructions <span className="mm-required">*</span>
                                </label>
                                <textarea
                                    id="r-instructions"
                                    name="instructions"
                                    className="mm-textarea"
                                    rows="4"
                                    placeholder="Step-by-step preparation guide..."
                                    value={form.instructions}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="mr-form-actions">
                            <button
                                type="button"
                                className="mm-btn mm-btn-outline"
                                onClick={() => {
                                    setShowForm(false);
                                    setEditingId(null);
                                }}
                                disabled={saving}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="mm-btn mm-btn-primary"
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : editingId
                                    ? "Update Recipe"
                                    : "Save Recipe"}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            {/* Filters */}
            <div className="mr-toolbar">
                <input
                    type="text"
                    className="mm-input"
                    placeholder="Search recipes by name, cuisine, or diet..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select
                    className="mm-select"
                    value={mealFilter}
                    onChange={(e) => setMealFilter(e.target.value)}
                    aria-label="Filter by meal type"
                >
                    <option value="all">All Meal Types</option>
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Snacks">Snacks</option>
                    <option value="Dinner">Dinner</option>
                </select>
                <span className="mm-muted">
                    {filteredRecipes.length} recipe{filteredRecipes.length === 1 ? "" : "s"}
                </span>
            </div>

            {loading ? (
                <LoadingSpinner message="Loading your recipes..." />
            ) : recipes.length === 0 ? (
                <EmptyState
                    title="No recipes created yet"
                    description="Start building your personal MealMate recipe library by adding your first healthy dish."
                    action={
                        <button
                            type="button"
                            className="mm-btn mm-btn-primary mm-btn-sm"
                            onClick={openAddForm}
                        >
                            + Add First Recipe
                        </button>
                    }
                />
            ) : filteredRecipes.length === 0 ? (
                <EmptyState
                    title="No matching recipes"
                    description="Adjust your search keyword or meal type filter to see more recipes."
                />
            ) : (
                <section className="mr-grid" aria-label="Recipe library">
                    {filteredRecipes.map((recipe) => (
                        <article className="mr-card" key={recipe.recipe_id}>
                            <div className="mr-card-img">
                                <img
                                    src={resolveImageUrl(recipe.image_url, recipe.meal_type)}
                                    alt={recipe.recipe_name}
                                />
                                <div className="mr-card-tags">
                                    <span className="mm-badge mm-badge-purple">
                                        {recipe.meal_type}
                                    </span>
                                    {recipe.diet_type && (
                                        <span className="mm-badge mm-badge-mint">
                                            {recipe.diet_type}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="mr-card-body">
                                <h3>{recipe.recipe_name}</h3>
                                <p className="mr-desc">
                                    {recipe.description || recipe.instructions}
                                </p>

                                <div className="mr-macros">
                                    <div>
                                        <strong>{Number(recipe.calories)}</strong>
                                        <span>kcal</span>
                                    </div>
                                    <div>
                                        <strong>{Number(recipe.protein)}g</strong>
                                        <span>Protein</span>
                                    </div>
                                    <div>
                                        <strong>{Number(recipe.carbohydrates)}g</strong>
                                        <span>Carbs</span>
                                    </div>
                                    <div>
                                        <strong>{Number(recipe.fats)}g</strong>
                                        <span>Fats</span>
                                    </div>
                                </div>

                                <div className="mr-meta-line">
                                    {recipe.cuisine && <span>{recipe.cuisine}</span>}
                                    {recipe.cooking_time !== null &&
                                        recipe.cooking_time !== undefined && (
                                            <span>{recipe.cooking_time} min</span>
                                        )}
                                    {recipe.difficulty && <span>{recipe.difficulty}</span>}
                                </div>

                                <div className="mr-card-actions">
                                    <Link
                                        to={`/nutritionist/recipes/${recipe.recipe_id}/ingredients`}
                                        className="mm-btn mm-btn-secondary mm-btn-sm"
                                    >
                                        Ingredients
                                    </Link>
                                    <button
                                        type="button"
                                        className="mm-btn mm-btn-outline mm-btn-sm"
                                        onClick={() => openEditForm(recipe)}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        className="mm-btn mm-btn-danger mm-btn-sm"
                                        onClick={() => setDeleteTarget(recipe)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </section>
            )}

            <ConfirmModal
                open={Boolean(deleteTarget)}
                title="Delete this recipe?"
                message={`Are you sure you want to delete "${deleteTarget?.recipe_name || ""}"? This cannot be undone. Note: if this recipe has linked ingredients, please remove them first.`}
                confirmLabel="Delete Recipe"
                variant="danger"
                loading={deleting}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </AppLayout>
    );
}

export default ManageRecipes;
