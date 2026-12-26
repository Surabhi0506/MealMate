const db = require("../config/db");

// Helper: look up nutritionist_id for logged-in nutritionist
async function getNutritionistIdByUser(userId) {
    const result = await db.query(
        `SELECT nutritionist_id
         FROM nutritionist_profiles
         WHERE user_id = $1`,
        [userId]
    );
    return result.rows.length > 0 ? result.rows[0].nutritionist_id : null;
}

// 1. Add a new recipe (nutritionist only)
const addRecipe = async (req, res) => {
    try {
        const {
            recipe_name,
            description,
            instructions,
            calories,
            protein,
            carbohydrates,
            fats,
            meal_type,
            diet_type,
            allergens,
            cuisine,
            cooking_time,
            difficulty,
            image_url
        } = req.body;

        if (
            !recipe_name ||
            !instructions ||
            calories === undefined ||
            protein === undefined ||
            carbohydrates === undefined ||
            fats === undefined ||
            !meal_type
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required recipe details"
            });
        }

        const nutritionValues = [calories, protein, carbohydrates, fats];
        if (
            nutritionValues.some(
                (value) => !Number.isFinite(Number(value)) || Number(value) < 0
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Nutrition values must be valid non-negative numbers"
            });
        }

        if (
            cooking_time !== undefined &&
            cooking_time !== null &&
            cooking_time !== "" &&
            (!Number.isFinite(Number(cooking_time)) || Number(cooking_time) < 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Cooking time must be a valid non-negative number"
            });
        }

        const nutritionistId = await getNutritionistIdByUser(req.user.userId);
        if (!nutritionistId) {
            return res.status(404).json({
                success: false,
                message: "Nutritionist profile not found"
            });
        }

        const result = await db.query(
            `INSERT INTO recipes
            (recipe_name, description, instructions, calories,
             protein, carbohydrates, fats, meal_type, diet_type,
             allergens, cuisine, cooking_time, difficulty, image_url, created_by)
            VALUES ($1, $2, $3, $4, $5, $6, $7,
                    $8, $9, $10, $11, $12, $13, $14, $15)
            RETURNING *`,
            [
                recipe_name.trim(),
                description || null,
                instructions.trim(),
                Number(calories),
                Number(protein),
                Number(carbohydrates),
                Number(fats),
                meal_type,
                diet_type || null,
                allergens || null,
                cuisine || null,
                cooking_time === undefined || cooking_time === null || cooking_time === ""
                    ? null
                    : Number(cooking_time),
                difficulty || null,
                typeof image_url === "string" && image_url.trim() ? image_url.trim() : null,
                nutritionistId
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Recipe added successfully",
            recipe: result.rows[0]
        });
    } catch (error) {
        console.error("Add recipe error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while adding recipe"
        });
    }
};

// 2. Get all recipes created by the logged-in nutritionist
const getRecipes = async (req, res) => {
    try {
        const nutritionistId = await getNutritionistIdByUser(req.user.userId);
        if (!nutritionistId) {
            return res.status(404).json({
                success: false,
                message: "Nutritionist profile not found"
            });
        }

        const result = await db.query(
            `SELECT *
             FROM recipes
             WHERE created_by = $1
             ORDER BY recipe_id DESC`,
            [nutritionistId]
        );

        return res.status(200).json({
            success: true,
            message: "Recipes fetched successfully",
            totalRecipes: result.rows.length,
            recipes: result.rows
        });
    } catch (error) {
        console.error("Get recipes error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching recipes"
        });
    }
};

// 3. Get alternative recipes (accessible to customers for meal switching & nutritionists)
const getAlternativeRecipes = async (req, res) => {
    try {
        const { meal_type, diet_type, search, exclude_recipe_id } = req.query;

        let allowedCreatorId = null;

        if (req.user.role === "nutritionist") {
            allowedCreatorId = await getNutritionistIdByUser(req.user.userId);
            if (!allowedCreatorId) {
                return res.status(404).json({
                    success: false,
                    message: "Nutritionist profile not found"
                });
            }
        } else {
            const cust = await db.query(
                `SELECT assigned_nutritionist_id
                 FROM users
                 WHERE user_id = $1 AND role = 'customer'`,
                [req.user.userId]
            );
            if (cust.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Customer not found"
                });
            }
            allowedCreatorId = cust.rows[0].assigned_nutritionist_id;

            // Customer with no assigned nutritionist sees no recipes from other nutritionists
            if (!allowedCreatorId) {
                return res.status(200).json({
                    success: true,
                    message: "No nutritionist is assigned to your account yet",
                    totalRecipes: 0,
                    recipes: []
                });
            }
        }

        const params = [allowedCreatorId];
        const conditions = ["r.created_by = $1"];

        if (meal_type && meal_type !== "all") {
            params.push(meal_type.trim());
            conditions.push(`LOWER(r.meal_type) = LOWER($${params.length})`);
        }

        if (diet_type && diet_type !== "all") {
            params.push(diet_type.trim());
            conditions.push(`LOWER(r.diet_type) = LOWER($${params.length})`);
        }

        if (search && search.trim()) {
            params.push(`%${search.trim()}%`);
            conditions.push(
                `(r.recipe_name ILIKE $${params.length} OR COALESCE(r.cuisine, '') ILIKE $${params.length} OR COALESCE(r.description, '') ILIKE $${params.length})`
            );
        }

        if (exclude_recipe_id && Number.isInteger(Number(exclude_recipe_id))) {
            params.push(Number(exclude_recipe_id));
            conditions.push(`r.recipe_id <> $${params.length}`);
        }

        const result = await db.query(
            `SELECT r.recipe_id, r.recipe_name, r.description, r.calories,
                    r.protein, r.carbohydrates, r.fats, r.meal_type,
                    r.diet_type, r.allergens, r.cuisine, r.cooking_time,
                    r.difficulty, r.image_url, r.created_by
             FROM recipes r
             WHERE ${conditions.join(" AND ")}
             ORDER BY r.recipe_name ASC`,
            params
        );

        return res.status(200).json({
            success: true,
            message: "Alternative recipes fetched successfully",
            totalRecipes: result.rows.length,
            recipes: result.rows
        });
    } catch (error) {
        console.error("Get alternative recipes error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching alternative recipes"
        });
    }
};

// 4. Get single recipe with ingredients (nutritionist owner OR assigned customer OR customer with recipe in their meal plan)
const getRecipeById = async (req, res) => {
    try {
        const recipeId = Number(req.params.recipeId);
        if (!Number.isInteger(recipeId) || recipeId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid recipe ID"
            });
        }

        const recipeResult = await db.query(
            `SELECT r.*
             FROM recipes r
             WHERE r.recipe_id = $1`,
            [recipeId]
        );

        if (recipeResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Recipe not found"
            });
        }

        const recipe = recipeResult.rows[0];

        if (req.user.role === "nutritionist") {
            const nutritionistId = await getNutritionistIdByUser(req.user.userId);
            if (!nutritionistId || recipe.created_by !== nutritionistId) {
                return res.status(403).json({
                    success: false,
                    message: "You do not have permission to view this recipe"
                });
            }
        } else {
            const access = await db.query(
                `SELECT 1
                 FROM users u
                 WHERE u.user_id = $1
                   AND u.role = 'customer'
                   AND (
                       u.assigned_nutritionist_id = $2
                       OR EXISTS (
                           SELECT 1
                           FROM meal_plans mp
                           JOIN meal_plan_items mpi ON mpi.meal_plan_id = mp.meal_plan_id
                           WHERE mp.user_id = u.user_id AND mpi.recipe_id = $3
                       )
                   )`,
                [req.user.userId, recipe.created_by, recipeId]
            );

            if (access.rows.length === 0) {
                return res.status(403).json({
                    success: false,
                    message: "You do not have access to this recipe"
                });
            }
        }

        const ingredientsResult = await db.query(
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
             ORDER BY i.ingredient_name ASC`,
            [recipeId]
        );

        return res.status(200).json({
            success: true,
            message: "Recipe fetched successfully",
            recipe: {
                ...recipe,
                ingredients: ingredientsResult.rows
            }
        });
    } catch (error) {
        console.error("Get recipe by ID error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching recipe"
        });
    }
};

// 5. Update an existing recipe
const updateRecipe = async (req, res) => {
    try {
        const recipeId = Number(req.params.recipeId);
        if (!Number.isInteger(recipeId) || recipeId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid recipe ID"
            });
        }

        const {
            recipe_name,
            description,
            instructions,
            calories,
            protein,
            carbohydrates,
            fats,
            meal_type,
            diet_type,
            allergens,
            cuisine,
            cooking_time,
            difficulty,
            image_url
        } = req.body;

        const nutritionToCheck = [calories, protein, carbohydrates, fats].filter(
            (v) => v !== undefined && v !== null
        );
        if (
            nutritionToCheck.some(
                (v) => !Number.isFinite(Number(v)) || Number(v) < 0
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Nutrition values must be valid non-negative numbers"
            });
        }

        if (
            cooking_time !== undefined &&
            cooking_time !== null &&
            cooking_time !== "" &&
            (!Number.isFinite(Number(cooking_time)) || Number(cooking_time) < 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Cooking time must be a valid non-negative number"
            });
        }

        const nutritionistId = await getNutritionistIdByUser(req.user.userId);
        if (!nutritionistId) {
            return res.status(404).json({
                success: false,
                message: "Nutritionist profile not found"
            });
        }

        const existingRecipe = await db.query(
            `SELECT recipe_id
             FROM recipes
             WHERE recipe_id = $1 AND created_by = $2`,
            [recipeId, nutritionistId]
        );

        if (existingRecipe.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Recipe not found or you do not have permission to update it"
            });
        }

        const result = await db.query(
            `UPDATE recipes
             SET recipe_name = COALESCE($1, recipe_name),
                 description = COALESCE($2, description),
                 instructions = COALESCE($3, instructions),
                 calories = COALESCE($4, calories),
                 protein = COALESCE($5, protein),
                 carbohydrates = COALESCE($6, carbohydrates),
                 fats = COALESCE($7, fats),
                 meal_type = COALESCE($8, meal_type),
                 diet_type = COALESCE($9, diet_type),
                 allergens = COALESCE($10, allergens),
                 cuisine = COALESCE($11, cuisine),
                 cooking_time = COALESCE($12, cooking_time),
                 difficulty = COALESCE($13, difficulty),
                 image_url = CASE WHEN $14::boolean THEN $15 ELSE image_url END
             WHERE recipe_id = $16 AND created_by = $17
             RETURNING *`,
            [
                recipe_name ?? null,
                description ?? null,
                instructions ?? null,
                calories ?? null,
                protein ?? null,
                carbohydrates ?? null,
                fats ?? null,
                meal_type ?? null,
                diet_type ?? null,
                allergens ?? null,
                cuisine ?? null,
                cooking_time === "" ? null : (cooking_time ?? null),
                difficulty ?? null,
                image_url !== undefined,
                typeof image_url === "string" && image_url.trim() ? image_url.trim() : null,
                recipeId,
                nutritionistId
            ]
        );

        return res.status(200).json({
            success: true,
            message: "Recipe updated successfully",
            recipe: result.rows[0]
        });
    } catch (error) {
        console.error("Update recipe error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while updating recipe"
        });
    }
};

// 6. Delete a recipe (cleans up recipe_ingredients; blocks with 409 if used in meal plans)
const deleteRecipe = async (req, res) => {
    const client = await db.connect();
    try {
        const recipeId = Number(req.params.recipeId);
        if (!Number.isInteger(recipeId) || recipeId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid recipe ID"
            });
        }

        const nutritionist = await client.query(
            `SELECT nutritionist_id
             FROM nutritionist_profiles
             WHERE user_id = $1`,
            [req.user.userId]
        );

        if (nutritionist.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Nutritionist profile not found"
            });
        }

        const nutritionistId = nutritionist.rows[0].nutritionist_id;

        const usedInPlan = await client.query(
            `SELECT 1 FROM meal_plan_items WHERE recipe_id = $1 LIMIT 1`,
            [recipeId]
        );
        if (usedInPlan.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "This recipe is currently used in a customer meal plan. Replace it in the meal plan before deleting."
            });
        }

        await client.query("BEGIN");

        const ownership = await client.query(
            `SELECT recipe_id, recipe_name
             FROM recipes
             WHERE recipe_id = $1 AND created_by = $2`,
            [recipeId, nutritionistId]
        );

        if (ownership.rows.length === 0) {
            await client.query("ROLLBACK");
            return res.status(404).json({
                success: false,
                message: "Recipe not found or you do not have permission to delete it"
            });
        }

        await client.query(
            `DELETE FROM recipe_ingredients WHERE recipe_id = $1`,
            [recipeId]
        );

        const result = await client.query(
            `DELETE FROM recipes
             WHERE recipe_id = $1 AND created_by = $2
             RETURNING recipe_id, recipe_name`,
            [recipeId, nutritionistId]
        );

        await client.query("COMMIT");

        return res.status(200).json({
            success: true,
            message: "Recipe deleted successfully",
            deletedRecipe: result.rows[0]
        });
    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Delete recipe error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while deleting recipe"
        });
    } finally {
        client.release();
    }
};

module.exports = {
    addRecipe,
    getRecipes,
    getAlternativeRecipes,
    getRecipeById,
    updateRecipe,
    deleteRecipe
};
