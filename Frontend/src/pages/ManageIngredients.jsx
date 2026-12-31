import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBanner from "../components/StatusBanner";
import EmptyState from "../components/EmptyState";
import ConfirmModal from "../components/ConfirmModal";
import { apiRequest } from "../utils/api";
import "./ManageIngredients.css";

function ManageIngredients() {
    const { recipeId: routeRecipeId } = useParams();
    const navigate = useNavigate();

    const [recipes, setRecipes] = useState([]);
    const [defaultRecipeId, setDefaultRecipeId] = useState("");
    const selectedRecipeId = routeRecipeId || defaultRecipeId;
    const [ingredients, setIngredients] = useState([]);
    const [recipeName, setRecipeName] = useState("");

    const [loadingRecipes, setLoadingRecipes] = useState(true);
    const [loadingIngredients, setLoadingIngredients] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [draftRows, setDraftRows] = useState([
        { ingredient_name: "", quantity: "", unit: "grams" }
    ]);

    const [editingIngId, setEditingIngId] = useState(null);
    const [editValues, setEditValues] = useState({ quantity: "", unit: "" });

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Load nutritionist's recipes for selector
    useEffect(() => {
        const controller = new AbortController();

        async function loadRecipes() {
            try {
                const data = await apiRequest("/api/recipes", { signal: controller.signal });
                const list = data.recipes || [];
                setRecipes(list);

                if (!routeRecipeId && list.length > 0) {
                    setDefaultRecipeId((prev) => prev || String(list[0].recipe_id));
                }
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message || "Unable to load recipes.");
                }
            } finally {
                setLoadingRecipes(false);
            }
        }

        loadRecipes();
        return () => controller.abort();
    }, [routeRecipeId]);

    // Helper for refreshing after mutations
    const refreshIngredients = async (id) => {
        if (!id) {
            setIngredients([]);
            setRecipeName("");
            return;
        }
        try {
            setLoadingIngredients(true);
            const data = await apiRequest(`/api/ingredients/${id}`);
            setIngredients(data.ingredients || []);
            setRecipeName(data.recipe || "");
        } catch (err) {
            setError(err.message || "Unable to fetch ingredients for this recipe.");
            setIngredients([]);
        } finally {
            setLoadingIngredients(false);
        }
    };

    useEffect(() => {
        if (!selectedRecipeId) return;
        const controller = new AbortController();

        async function loadIngredients() {
            try {
                setLoadingIngredients(true);
                setError("");
                const data = await apiRequest(`/api/ingredients/${selectedRecipeId}`, {
                    signal: controller.signal
                });
                setIngredients(data.ingredients || []);
                setRecipeName(data.recipe || "");
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message || "Unable to fetch ingredients for this recipe.");
                    setIngredients([]);
                }
            } finally {
                setLoadingIngredients(false);
            }
        }

        loadIngredients();
        return () => controller.abort();
    }, [selectedRecipeId]);

    const handleSelectRecipe = (e) => {
        const nextId = e.target.value;
        setDefaultRecipeId(nextId);
        setSuccess("");
        setError("");
        setEditingIngId(null);
        if (nextId) {
            navigate(`/nutritionist/recipes/${nextId}/ingredients`, { replace: true });
        }
    };

    const updateDraftRow = (idx, field, value) => {
        setDraftRows((prev) =>
            prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
        );
    };

    const addDraftRow = () => {
        setDraftRows((prev) => [
            ...prev,
            { ingredient_name: "", quantity: "", unit: "grams" }
        ]);
    };

    const removeDraftRow = (idx) => {
        setDraftRows((prev) => prev.filter((_, i) => i !== idx));
    };

    const handleAddIngredients = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!selectedRecipeId) {
            setError("Please select a recipe first.");
            return;
        }

        const cleaned = draftRows.map((row) => ({
            ingredient_name: row.ingredient_name.trim(),
            quantity: Number(row.quantity),
            unit: row.unit.trim()
        }));

        for (const item of cleaned) {
            if (!item.ingredient_name || !item.unit || !Number.isFinite(item.quantity) || item.quantity <= 0) {
                setError("Every ingredient needs a name, a positive quantity, and a unit.");
                return;
            }
        }

        try {
            setSubmitting(true);
            await apiRequest(`/api/ingredients/${selectedRecipeId}`, {
                method: "POST",
                body: { ingredients: cleaned }
            });
            setDraftRows([{ ingredient_name: "", quantity: "", unit: "grams" }]);
            setSuccess("Ingredients added successfully!");
            await refreshIngredients(selectedRecipeId);
        } catch (err) {
            setError(err.message || "Unable to add ingredients. Avoid adding duplicates of existing ingredients.");
        } finally {
            setSubmitting(false);
        }
    };

    const startEdit = (item) => {
        setEditingIngId(item.ingredient_id);
        setEditValues({
            quantity: String(item.quantity),
            unit: item.unit || ""
        });
    };

    const saveEdit = async (ingredientId) => {
        setError("");
        setSuccess("");

        if (
            !Number.isFinite(Number(editValues.quantity)) ||
            Number(editValues.quantity) <= 0 ||
            !editValues.unit.trim()
        ) {
            setError("Quantity must be positive and unit cannot be empty.");
            return;
        }

        try {
            setSubmitting(true);
            const data = await apiRequest(
                `/api/ingredients/${selectedRecipeId}/${ingredientId}`,
                {
                    method: "PUT",
                    body: {
                        quantity: Number(editValues.quantity),
                        unit: editValues.unit.trim()
                    }
                }
            );
            setIngredients((prev) =>
                prev.map((item) =>
                    item.ingredient_id === ingredientId
                        ? { ...item, quantity: data.ingredient.quantity, unit: data.ingredient.unit }
                        : item
                )
            );
            setEditingIngId(null);
            setSuccess("Ingredient updated successfully!");
        } catch (err) {
            setError(err.message || "Unable to update ingredient.");
        } finally {
            setSubmitting(false);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setError("");
        setSuccess("");
        try {
            setDeleting(true);
            await apiRequest(
                `/api/ingredients/${selectedRecipeId}/${deleteTarget.ingredient_id}`,
                { method: "DELETE" }
            );
            setIngredients((prev) =>
                prev.filter((item) => item.ingredient_id !== deleteTarget.ingredient_id)
            );
            setSuccess(`Removed "${deleteTarget.ingredient_name}" from recipe.`);
            setDeleteTarget(null);
        } catch (err) {
            setDeleteTarget(null);
            setError(err.message || "Unable to remove ingredient.");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <AppLayout title="Manage Ingredients">
            <div className="mm-page-header">
                <div>
                    <h1 className="mm-page-title">Manage Ingredients</h1>
                    <p className="mm-page-subtitle">
                        Add, edit, or remove ingredients, quantities, and units for your recipes.
                    </p>
                </div>
                <Link to="/nutritionist/recipes" className="mm-btn mm-btn-outline">
                    ← Back to Recipes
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

            {loadingRecipes ? (
                <LoadingSpinner message="Loading recipes..." />
            ) : recipes.length === 0 ? (
                <EmptyState
                    title="No recipes available"
                    description="Create a recipe first so you can attach ingredients, quantities, and units to it."
                    action={
                        <Link to="/nutritionist/recipes" className="mm-btn mm-btn-primary mm-btn-sm">
                            Go to Manage Recipes
                        </Link>
                    }
                />
            ) : (
                <>
                    {/* Recipe Selector */}
                    <section className="mm-card mi-selector-card">
                        <div className="mm-form-group">
                            <label className="mm-label" htmlFor="mi-recipe-select">
                                Select Recipe
                            </label>
                            <select
                                id="mi-recipe-select"
                                className="mm-select"
                                value={selectedRecipeId}
                                onChange={handleSelectRecipe}
                            >
                                {recipes.map((r) => (
                                    <option key={r.recipe_id} value={r.recipe_id}>
                                        {r.recipe_name} ({r.meal_type})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <span className="mm-badge mm-badge-purple">
                            {ingredients.length} ingredient{ingredients.length === 1 ? "" : "s"} linked
                        </span>
                    </section>

                    <div className="mi-layout">
                        {/* Add Ingredients Form */}
                        <section className="mm-card mm-card-soft">
                            <div className="mm-section-header">
                                <h2 className="mm-section-title">Add Ingredients</h2>
                                <button
                                    type="button"
                                    className="mm-btn mm-btn-secondary mm-btn-sm"
                                    onClick={addDraftRow}
                                >
                                    + Row
                                </button>
                            </div>

                            <form onSubmit={handleAddIngredients}>
                                {draftRows.map((row, idx) => (
                                    <div className="mi-draft-row" key={idx}>
                                        <input
                                            type="text"
                                            className="mm-input"
                                            placeholder="Ingredient name"
                                            value={row.ingredient_name}
                                            onChange={(e) =>
                                                updateDraftRow(idx, "ingredient_name", e.target.value)
                                            }
                                            required
                                        />
                                        <input
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            className="mm-input"
                                            placeholder="Qty"
                                            value={row.quantity}
                                            onChange={(e) =>
                                                updateDraftRow(idx, "quantity", e.target.value)
                                            }
                                            required
                                        />
                                        <input
                                            type="text"
                                            className="mm-input"
                                            placeholder="Unit"
                                            value={row.unit}
                                            onChange={(e) =>
                                                updateDraftRow(idx, "unit", e.target.value)
                                            }
                                            required
                                        />
                                        {draftRows.length > 1 ? (
                                            <button
                                                type="button"
                                                className="mm-btn mm-btn-danger mm-btn-sm"
                                                onClick={() => removeDraftRow(idx)}
                                                aria-label="Remove row"
                                            >
                                                ×
                                            </button>
                                        ) : (
                                            <span />
                                        )}
                                    </div>
                                ))}

                                <button
                                    type="submit"
                                    className="mm-btn mm-btn-primary"
                                    style={{ width: "100%", marginTop: 10 }}
                                    disabled={submitting}
                                >
                                    {submitting ? "Adding..." : "Save Ingredients to Recipe"}
                                </button>
                            </form>
                        </section>

                        {/* Current Ingredients Table */}
                        <section className="mm-card">
                            <div className="mm-section-header">
                                <h2 className="mm-section-title">
                                    Ingredients for {recipeName || "Selected Recipe"}
                                </h2>
                            </div>

                            {loadingIngredients ? (
                                <LoadingSpinner message="Loading ingredients..." />
                            ) : ingredients.length === 0 ? (
                                <EmptyState
                                    title="No ingredients added yet"
                                    description="Use the form on the left to add ingredients, quantities, and units for this recipe."
                                />
                            ) : (
                                <div className="mm-table-wrap">
                                    <table className="mm-table">
                                        <thead>
                                            <tr>
                                                <th>Ingredient</th>
                                                <th>Quantity</th>
                                                <th>Unit</th>
                                                <th style={{ textAlign: "right" }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {ingredients.map((item) => (
                                                <tr key={item.recipe_ingredient_id}>
                                                    <td>
                                                        <strong>{item.ingredient_name}</strong>
                                                    </td>
                                                    <td>
                                                        {editingIngId === item.ingredient_id ? (
                                                            <input
                                                                type="number"
                                                                min="0.01"
                                                                step="0.01"
                                                                className="mm-input"
                                                                style={{ maxWidth: 96, padding: "7px 10px" }}
                                                                value={editValues.quantity}
                                                                onChange={(e) =>
                                                                    setEditValues((prev) => ({
                                                                        ...prev,
                                                                        quantity: e.target.value
                                                                    }))
                                                                }
                                                            />
                                                        ) : (
                                                            item.quantity
                                                        )}
                                                    </td>
                                                    <td>
                                                        {editingIngId === item.ingredient_id ? (
                                                            <input
                                                                type="text"
                                                                className="mm-input"
                                                                style={{ maxWidth: 110, padding: "7px 10px" }}
                                                                value={editValues.unit}
                                                                onChange={(e) =>
                                                                    setEditValues((prev) => ({
                                                                        ...prev,
                                                                        unit: e.target.value
                                                                    }))
                                                                }
                                                            />
                                                        ) : (
                                                            item.unit
                                                        )}
                                                    </td>
                                                    <td style={{ textAlign: "right" }}>
                                                        {editingIngId === item.ingredient_id ? (
                                                            <div style={{ display: "inline-flex", gap: 6 }}>
                                                                <button
                                                                    type="button"
                                                                    className="mm-btn mm-btn-primary mm-btn-sm"
                                                                    onClick={() => saveEdit(item.ingredient_id)}
                                                                    disabled={submitting}
                                                                >
                                                                    Save
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    className="mm-btn mm-btn-outline mm-btn-sm"
                                                                    onClick={() => setEditingIngId(null)}
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <div style={{ display: "inline-flex", gap: 6 }}>
                                                                <button
                                                                    type="button"
                                                                    className="mm-btn mm-btn-outline mm-btn-sm"
                                                                    onClick={() => startEdit(item)}
                                                                >
                                                                    Edit
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    className="mm-btn mm-btn-danger mm-btn-sm"
                                                                    onClick={() => setDeleteTarget(item)}
                                                                >
                                                                    Remove
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </div>
                </>
            )}

            <ConfirmModal
                open={Boolean(deleteTarget)}
                title="Remove ingredient?"
                message={`Remove "${deleteTarget?.ingredient_name || ""}" from ${recipeName || "this recipe"}?`}
                confirmLabel="Remove"
                variant="danger"
                loading={deleting}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </AppLayout>
    );
}

export default ManageIngredients;
