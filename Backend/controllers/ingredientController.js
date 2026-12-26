
const db = require("../config/db");

// 1. Add ingredients to a recipe
const addIngredients = async (req, res) => {
    try {
        const { recipeId } = req.params;
        const { ingredients } = req.body;

        if (!Array.isArray(ingredients) || ingredients.length === 0) {
            return res.status(400).json({
                message: "Please provide at least one ingredient"
            });
        }

        // Find the logged-in nutritionist
        const nutritionist = await db.query(
            `SELECT nutritionist_id
             FROM nutritionist_profiles
             WHERE user_id = $1`,
            [req.user.userId]
        );

        if (nutritionist.rows.length === 0) {
            return res.status(404).json({
                message: "Nutritionist profile not found"
            });
        }

        const nutritionistId = nutritionist.rows[0].nutritionist_id;

        // Check recipe ownership
        const recipe = await db.query(
            `SELECT recipe_id
             FROM recipes
             WHERE recipe_id = $1 AND created_by = $2`,
            [recipeId, nutritionistId]
        );

        if (recipe.rows.length === 0) {
            return res.status(404).json({
                message: "Recipe not found or you do not have permission"
            });
        }

        // Validate ingredient details
        for (const item of ingredients) {
            if (
                !item.ingredient_name ||
                !item.quantity ||
                Number(item.quantity) <= 0 ||
                !Number.isFinite(Number(item.quantity)) ||
                !item.unit
            ) {
                return res.status(400).json({
                    message: "Each ingredient needs a name, positive quantity and unit"
                });
            }
        }

        const client = await db.connect();

        try {
            await client.query("BEGIN");

            const addedIngredients = [];

            for (const item of ingredients) {
                // Find or create ingredient
                const ingredientResult = await client.query(
                    `INSERT INTO ingredients (ingredient_name)
                     VALUES ($1)
                     ON CONFLICT (ingredient_name)
                     DO UPDATE SET ingredient_name = EXCLUDED.ingredient_name
                     RETURNING ingredient_id, ingredient_name`,
                    [item.ingredient_name.trim()]
                );

                const ingredientId = ingredientResult.rows[0].ingredient_id;

                // Link ingredient with recipe
                const linkResult = await client.query(
                    `INSERT INTO recipe_ingredients
                     (recipe_id, ingredient_id, quantity, unit)
                     VALUES ($1, $2, $3, $4)
                     RETURNING *`,
                    [recipeId, ingredientId, item.quantity, item.unit]
                );

                addedIngredients.push({
                    ...linkResult.rows[0],
                    ingredient_name: ingredientResult.rows[0].ingredient_name
                });
            }

            await client.query("COMMIT");

            res.status(201).json({
                message: "Ingredients added successfully",
                ingredients: addedIngredients
            });

        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }

    } catch (error) {
        console.error("Add ingredients error:", error);
        res.status(500).json({
            message: "Server error while adding ingredients"
        });
    }
};


// 2. Get all ingredients of a recipe
const getIngredients = async (req, res) => {
    try {
        const { recipeId } = req.params;

        // Find logged-in nutritionist
        const nutritionist = await db.query(
            `SELECT nutritionist_id
             FROM nutritionist_profiles
             WHERE user_id = $1`,
            [req.user.userId]
        );

        if (nutritionist.rows.length === 0) {
            return res.status(404).json({
                message: "Nutritionist profile not found"
            });
        }

        const nutritionistId = nutritionist.rows[0].nutritionist_id;

        // Check recipe ownership
        const recipe = await db.query(
            `SELECT recipe_id, recipe_name
             FROM recipes
             WHERE recipe_id = $1 AND created_by = $2`,
            [recipeId, nutritionistId]
        );

        if (recipe.rows.length === 0) {
            return res.status(404).json({
                message: "Recipe not found or you do not have permission"
            });
        }

        // Fetch ingredients
        const result = await db.query(
            `SELECT
                ri.recipe_ingredient_id,
                i.ingredient_id,
                i.ingredient_name,
                ri.quantity,
                ri.unit
             FROM recipe_ingredients ri
             JOIN ingredients i
             ON ri.ingredient_id = i.ingredient_id
             WHERE ri.recipe_id = $1
             ORDER BY i.ingredient_name`,
            [recipeId]
        );

        res.status(200).json({
            message: "Ingredients fetched successfully",
            recipe: recipe.rows[0].recipe_name,
            totalIngredients: result.rows.length,
            ingredients: result.rows
        });

    } catch (error) {
        console.error("Get ingredients error:", error);
        res.status(500).json({
            message: "Server error while fetching ingredients"
        });
    }
};


// 3. Update an ingredient quantity
const updateIngredient = async (req, res) => {
    try {
        const { recipeId, ingredientId } = req.params;
        const { quantity, unit } = req.body;

        if (quantity === undefined && unit === undefined) {
            return res.status(400).json({
                message: "Provide quantity or unit to update"
            });
        }

        if (quantity !== undefined &&
            (!Number.isFinite(Number(quantity)) || Number(quantity) <= 0)) {
            return res.status(400).json({
                message: "Quantity must be a positive number"
            });
        }

        if (unit !== undefined &&
            (typeof unit !== "string" || !unit.trim())) {
            return res.status(400).json({
                message: "Unit must be a non-empty string"
            });
        }

        // Find nutritionist
        const nutritionist = await db.query(
            `SELECT nutritionist_id
             FROM nutritionist_profiles
             WHERE user_id = $1`,
            [req.user.userId]
        );

        if (nutritionist.rows.length === 0) {
            return res.status(404).json({
                message: "Nutritionist profile not found"
            });
        }

        const nutritionistId = nutritionist.rows[0].nutritionist_id;

        // Check recipe ownership and update ingredient
        const result = await db.query(
            `UPDATE recipe_ingredients ri
             SET quantity = COALESCE($1, ri.quantity),
                 unit = COALESCE($2, ri.unit)
             FROM recipes r
             WHERE ri.recipe_id = r.recipe_id
             AND ri.recipe_id = $3
             AND ri.ingredient_id = $4
             AND r.created_by = $5
             RETURNING ri.*`,
            [
                quantity ?? null,
                unit?.trim() ?? null,
                recipeId,
                ingredientId,
                nutritionistId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Ingredient not found in this recipe"
            });
        }

        res.status(200).json({
            message: "Ingredient updated successfully",
            ingredient: result.rows[0]
        });

    } catch (error) {
        console.error("Update ingredient error:", error);
        res.status(500).json({
            message: "Server error while updating ingredient"
        });
    }
};


// 4. Remove an ingredient from a recipe
const deleteIngredient = async (req, res) => {
    try {
        const { recipeId, ingredientId } = req.params;

        // Find nutritionist
        const nutritionist = await db.query(
            `SELECT nutritionist_id
             FROM nutritionist_profiles
             WHERE user_id = $1`,
            [req.user.userId]
        );

        if (nutritionist.rows.length === 0) {
            return res.status(404).json({
                message: "Nutritionist profile not found"
            });
        }

        const nutritionistId = nutritionist.rows[0].nutritionist_id;

        // Delete ingredient only from the nutritionist's recipe
        const result = await db.query(
            `DELETE FROM recipe_ingredients ri
             USING recipes r
             WHERE ri.recipe_id = r.recipe_id
             AND ri.recipe_id = $1
             AND ri.ingredient_id = $2
             AND r.created_by = $3
             RETURNING ri.*`,
            [recipeId, ingredientId, nutritionistId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Ingredient not found in this recipe"
            });
        }

        res.status(200).json({
            message: "Ingredient removed successfully"
        });

    } catch (error) {
        console.error("Delete ingredient error:", error);
        res.status(500).json({
            message: "Server error while removing ingredient"
        });
    }
};

module.exports = {
    addIngredients, getIngredients, updateIngredient, deleteIngredient
};
