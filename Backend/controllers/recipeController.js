
const db = require("../config/db");

// 1. Add a new recipe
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
            cuisine,
            cooking_time,
            difficulty
        } = req.body;

        // Check required fields
        if (!recipe_name || !instructions || calories === undefined ||
            protein === undefined || carbohydrates === undefined ||
            fats === undefined || !meal_type) {
            return res.status(400).json({
                message: "Please provide all required recipe details"
            });
        }

        // Validate nutrition values
        const nutritionValues = [calories, protein, carbohydrates, fats];

        if (nutritionValues.some(value =>
            !Number.isFinite(Number(value)) || Number(value) < 0
        )) {
            return res.status(400).json({
                message: "Nutrition values must be valid non-negative numbers"
            });
        }

        // Find the logged-in nutritionist's ID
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

        // Insert recipe
        const result = await db.query(
            `INSERT INTO recipes
            (recipe_name, description, instructions, calories,
             protein, carbohydrates, fats, meal_type, diet_type,
             cuisine, cooking_time, difficulty, created_by)
            VALUES ($1, $2, $3, $4, $5, $6, $7,
                    $8, $9, $10, $11, $12, $13)
            RETURNING *`,
            [
                recipe_name,
                description || null,
                instructions,
                calories,
                protein,
                carbohydrates,
                fats,
                meal_type,
                diet_type || null,
                cuisine || null,
                cooking_time || null,
                difficulty || null,
                nutritionistId
            ]
        );

        res.status(201).json({
            message: "Recipe added successfully",
            recipe: result.rows[0]
        });

    } catch (error) {
        console.error("Add recipe error:", error);
        res.status(500).json({
            message: "Server error while adding recipe"
        });
    }
};

// 2. Get all recipes created by the logged-in nutritionist
const getRecipes = async (req, res) => {
    try {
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

        const result = await db.query(
            `SELECT *
             FROM recipes
             WHERE created_by = $1
             ORDER BY recipe_id DESC`,
            [nutritionistId]
        );

        res.status(200).json({
            message: "Recipes fetched successfully",
            totalRecipes: result.rows.length,
            recipes: result.rows
        });

    } catch (error) {
        console.error("Get recipes error:", error);
        res.status(500).json({
            message: "Server error while fetching recipes"
        });
    }
};


 // 3. Update an existing recipe
const updateRecipe = async (req, res) => {
    try {
        const { recipeId } = req.params;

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
            cuisine,
            cooking_time,
            difficulty
        } = req.body;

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

        // Check if the recipe belongs to this nutritionist
        const existingRecipe = await db.query(
            `SELECT recipe_id
             FROM recipes
             WHERE recipe_id = $1 AND created_by = $2`,
            [recipeId, nutritionistId]
        );

        if (existingRecipe.rows.length === 0) {
            return res.status(404).json({
                message: "Recipe not found or you do not have permission to update it"
            });
        }

        // Update recipe details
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
                 cuisine = COALESCE($10, cuisine),
                 cooking_time = COALESCE($11, cooking_time),
                 difficulty = COALESCE($12, difficulty)
             WHERE recipe_id = $13 AND created_by = $14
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
                cuisine ?? null,
                cooking_time ?? null,
                difficulty ?? null,
                recipeId,
                nutritionistId
            ]
        );

        res.status(200).json({
            message: "Recipe updated successfully",
            recipe: result.rows[0]
        });

    } catch (error) {
        console.error("Update recipe error:", error);
        res.status(500).json({
            message: "Server error while updating recipe"
        });
    }
};


// 4. Delete a recipe
const deleteRecipe = async (req, res) => {
    try {
        const { recipeId } = req.params;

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

        // Delete only if the recipe belongs to this nutritionist
        const result = await db.query(
            `DELETE FROM recipes
             WHERE recipe_id = $1 AND created_by = $2
             RETURNING recipe_id, recipe_name`,
            [recipeId, nutritionistId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Recipe not found or you do not have permission to delete it"
            });
        }

        res.status(200).json({
            message: "Recipe deleted successfully",
            deletedRecipe: result.rows[0]
        });

    } catch (error) {
        console.error("Delete recipe error:", error);
        res.status(500).json({
            message: "Server error while deleting recipe"
        });
    }
};


module.exports = {
    addRecipe,
    getRecipes,
    updateRecipe,
    deleteRecipe
};
