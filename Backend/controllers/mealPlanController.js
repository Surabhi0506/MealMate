const db = require("../config/db");

// Helper: get nutritionist_id from logged-in user_id
async function getNutritionistId(clientOrDb, userId) {
    const result = await clientOrDb.query(
        `SELECT nutritionist_id
         FROM nutritionist_profiles
         WHERE user_id = $1`,
        [userId]
    );
    return result.rows.length > 0 ? result.rows[0].nutritionist_id : null;
}

// Helper: format a DATE string check (YYYY-MM-DD)
function isValidDateString(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }
    const d = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// Helper: fetch meal_plan_items joined with recipe details
async function fetchPlanItems(clientOrDb, mealPlanId) {
    const result = await clientOrDb.query(
        `SELECT
            mpi.meal_item_id,
            mpi.meal_plan_id,
            mpi.recipe_id,
            TO_CHAR(mpi.meal_date, 'YYYY-MM-DD') AS meal_date,
            mpi.meal_type,
            mpi.planned_calories,
            mpi.is_switched,
            r.recipe_name,
            r.description,
            r.calories,
            r.protein,
            r.carbohydrates,
            r.fats,
            r.diet_type,
            r.allergens,
            r.cuisine,
            r.cooking_time,
            r.difficulty,
            r.image_url
         FROM meal_plan_items mpi
         JOIN recipes r ON mpi.recipe_id = r.recipe_id
         WHERE mpi.meal_plan_id = $1
         ORDER BY mpi.meal_date ASC,
                  CASE LOWER(mpi.meal_type)
                      WHEN 'breakfast' THEN 1
                      WHEN 'lunch' THEN 2
                      WHEN 'snacks' THEN 3
                      WHEN 'snack' THEN 3
                      WHEN 'dinner' THEN 4
                      ELSE 5
                  END ASC,
                  mpi.meal_item_id ASC`,
        [mealPlanId]
    );
    return result.rows;
}

// Helper: normalize and validate items against nutritionist's recipes & plan dates
async function validateAndPrepareItems(client, items, nutritionistId, startDate, endDate) {
    if (!Array.isArray(items)) {
        return { error: "Meal plan items must be an array" };
    }

    if (items.length === 0) {
        return { prepared: [] };
    }

    const recipeIds = Array.from(
        new Set(items.map((it) => Number(it.recipe_id)))
    );

    if (recipeIds.some((id) => !Number.isInteger(id) || id <= 0)) {
        return { error: "Each meal item must have a valid recipe_id" };
    }

    const recipesResult = await client.query(
        `SELECT recipe_id, calories
         FROM recipes
         WHERE recipe_id = ANY($1::int[]) AND created_by = $2`,
        [recipeIds, nutritionistId]
    );

    const caloriesByRecipe = new Map(
        recipesResult.rows.map((r) => [Number(r.recipe_id), Number(r.calories)])
    );

    if (caloriesByRecipe.size !== recipeIds.length) {
        return {
            error: "One or more selected recipes do not exist or do not belong to you"
        };
    }

    const prepared = [];
    for (const item of items) {
        const recipeId = Number(item.recipe_id);
        const mealDate = item.meal_date;
        const mealType = typeof item.meal_type === "string" ? item.meal_type.trim() : "";

        if (!isValidDateString(mealDate)) {
            return { error: `Invalid meal_date: ${mealDate}` };
        }
        if (mealDate < startDate || mealDate > endDate) {
            return {
                error: `Meal date ${mealDate} must fall between ${startDate} and ${endDate}`
            };
        }
        if (!mealType) {
            return { error: "Each meal item must specify a meal_type" };
        }

        prepared.push({
            recipe_id: recipeId,
            meal_date: mealDate,
            meal_type: mealType,
            planned_calories: caloriesByRecipe.get(recipeId)
        });
    }

    return { prepared };
}

// 1. Create a meal plan (nutritionist only)
const createMealPlan = async (req, res) => {
    const client = await db.connect();
    try {
        const {
            user_id,
            start_date,
            end_date,
            daily_calorie_target,
            items = []
        } = req.body;

        const customerId = Number(user_id);
        const calorieTarget = Number(daily_calorie_target);

        if (!Number.isInteger(customerId) || customerId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid assigned customer"
            });
        }

        if (!isValidDateString(start_date) || !isValidDateString(end_date)) {
            return res.status(400).json({
                success: false,
                message: "Start date and end date must be valid YYYY-MM-DD dates"
            });
        }

        if (end_date < start_date) {
            return res.status(400).json({
                success: false,
                message: "End date must be on or after the start date"
            });
        }

        if (!Number.isInteger(calorieTarget) || calorieTarget <= 0) {
            return res.status(400).json({
                success: false,
                message: "Daily calorie target must be a positive whole number"
            });
        }

        const nutritionistId = await getNutritionistId(client, req.user.userId);
        if (!nutritionistId) {
            return res.status(404).json({
                success: false,
                message: "Nutritionist profile not found"
            });
        }

        // Verify customer is assigned to this nutritionist
        const custCheck = await client.query(
            `SELECT user_id, name
             FROM users
             WHERE user_id = $1
               AND role = 'customer'
               AND assigned_nutritionist_id = $2`,
            [customerId, nutritionistId]
        );

        if (custCheck.rows.length === 0) {
            return res.status(403).json({
                success: false,
                message: "Customer not found or not assigned to you"
            });
        }

        const { prepared, error: itemError } = await validateAndPrepareItems(
            client,
            items,
            nutritionistId,
            start_date,
            end_date
        );

        if (itemError) {
            return res.status(400).json({
                success: false,
                message: itemError
            });
        }

        await client.query("BEGIN");

        const planResult = await client.query(
            `INSERT INTO meal_plans (user_id, start_date, end_date, daily_calorie_target)
             VALUES ($1, $2, $3, $4)
             RETURNING meal_plan_id, user_id,
                       TO_CHAR(start_date, 'YYYY-MM-DD') AS start_date,
                       TO_CHAR(end_date, 'YYYY-MM-DD') AS end_date,
                       daily_calorie_target`,
            [customerId, start_date, end_date, calorieTarget]
        );

        const mealPlan = planResult.rows[0];

        for (const item of prepared) {
            await client.query(
                `INSERT INTO meal_plan_items
                 (meal_plan_id, recipe_id, meal_date, meal_type, planned_calories, is_switched)
                 VALUES ($1, $2, $3, $4, $5, FALSE)`,
                [
                    mealPlan.meal_plan_id,
                    item.recipe_id,
                    item.meal_date,
                    item.meal_type,
                    item.planned_calories
                ]
            );
        }

        await client.query("COMMIT");

        const savedItems = await fetchPlanItems(client, mealPlan.meal_plan_id);

        return res.status(201).json({
            success: true,
            message: "Meal plan created successfully",
            mealPlan,
            items: savedItems
        });
    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Create meal plan error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while creating meal plan"
        });
    } finally {
        client.release();
    }
};

// 2. List all meal plans for the nutritionist's assigned customers
const getNutritionistMealPlans = async (req, res) => {
    try {
        const nutritionistId = await getNutritionistId(db, req.user.userId);
        if (!nutritionistId) {
            return res.status(404).json({
                success: false,
                message: "Nutritionist profile not found"
            });
        }

        const result = await db.query(
            `SELECT
                mp.meal_plan_id,
                mp.user_id,
                u.name AS customer_name,
                u.email AS customer_email,
                TO_CHAR(mp.start_date, 'YYYY-MM-DD') AS start_date,
                TO_CHAR(mp.end_date, 'YYYY-MM-DD') AS end_date,
                mp.daily_calorie_target,
                COUNT(mpi.meal_item_id)::int AS item_count,
                (CURRENT_DATE BETWEEN mp.start_date AND mp.end_date) AS is_active
             FROM meal_plans mp
             JOIN users u ON mp.user_id = u.user_id
             LEFT JOIN meal_plan_items mpi ON mp.meal_plan_id = mpi.meal_plan_id
             WHERE u.assigned_nutritionist_id = $1
             GROUP BY mp.meal_plan_id, u.name, u.email
             ORDER BY mp.start_date DESC, mp.meal_plan_id DESC`,
            [nutritionistId]
        );

        const activeMealPlans = result.rows.filter((p) => p.is_active).length;

        return res.status(200).json({
            success: true,
            message: "Meal plans fetched successfully",
            totalMealPlans: result.rows.length,
            activeMealPlans,
            mealPlans: result.rows
        });
    } catch (error) {
        console.error("Get nutritionist meal plans error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching meal plans"
        });
    }
};

// 3. Get meal plans for a specific assigned customer (nutritionist only)
const getCustomerMealPlans = async (req, res) => {
    try {
        const customerId = Number(req.params.customerId);
        if (!Number.isInteger(customerId) || customerId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid customer ID"
            });
        }

        const nutritionistId = await getNutritionistId(db, req.user.userId);
        if (!nutritionistId) {
            return res.status(404).json({
                success: false,
                message: "Nutritionist profile not found"
            });
        }

        const custCheck = await db.query(
            `SELECT user_id, name
             FROM users
             WHERE user_id = $1
               AND role = 'customer'
               AND assigned_nutritionist_id = $2`,
            [customerId, nutritionistId]
        );

        if (custCheck.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer not found or not assigned to you"
            });
        }

        const plansResult = await db.query(
            `SELECT
                meal_plan_id,
                user_id,
                TO_CHAR(start_date, 'YYYY-MM-DD') AS start_date,
                TO_CHAR(end_date, 'YYYY-MM-DD') AS end_date,
                daily_calorie_target,
                (CURRENT_DATE BETWEEN start_date AND end_date) AS is_active
             FROM meal_plans
             WHERE user_id = $1
             ORDER BY is_active DESC, end_date DESC, meal_plan_id DESC`,
            [customerId]
        );

        const activePlan = plansResult.rows[0] || null;
        const items = activePlan
            ? await fetchPlanItems(db, activePlan.meal_plan_id)
            : [];

        return res.status(200).json({
            success: true,
            message: "Customer meal plans fetched successfully",
            mealPlan: activePlan,
            items,
            allPlans: plansResult.rows
        });
    } catch (error) {
        console.error("Get customer meal plans error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching customer meal plans"
        });
    }
};

// 4. Get logged-in customer's own meal plan (customer only)
const getMyMealPlan = async (req, res) => {
    try {
        const requestedPlanId = req.query.meal_plan_id
            ? Number(req.query.meal_plan_id)
            : null;

        const plansResult = await db.query(
            `SELECT
                meal_plan_id,
                user_id,
                TO_CHAR(start_date, 'YYYY-MM-DD') AS start_date,
                TO_CHAR(end_date, 'YYYY-MM-DD') AS end_date,
                daily_calorie_target,
                (CURRENT_DATE BETWEEN start_date AND end_date) AS is_active
             FROM meal_plans
             WHERE user_id = $1
             ORDER BY is_active DESC, end_date DESC, meal_plan_id DESC`,
            [req.user.userId]
        );

        if (plansResult.rows.length === 0) {
            return res.status(200).json({
                success: true,
                message: "No meal plan assigned yet",
                mealPlan: null,
                items: [],
                allPlans: []
            });
        }

        let activePlan = plansResult.rows[0];
        if (requestedPlanId && Number.isInteger(requestedPlanId)) {
            const match = plansResult.rows.find(
                (p) => p.meal_plan_id === requestedPlanId
            );
            if (match) activePlan = match;
        }

        const items = await fetchPlanItems(db, activePlan.meal_plan_id);

        return res.status(200).json({
            success: true,
            message: "Meal plan fetched successfully",
            mealPlan: activePlan,
            items,
            allPlans: plansResult.rows
        });
    } catch (error) {
        console.error("Get my meal plan error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching your meal plan"
        });
    }
};

// 5. Get single meal plan item for switching (customer only)
const getMealItemById = async (req, res) => {
    try {
        const mealItemId = Number(req.params.mealItemId);
        if (!Number.isInteger(mealItemId) || mealItemId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid meal item ID"
            });
        }

        const result = await db.query(
            `SELECT
                mpi.meal_item_id,
                mpi.meal_plan_id,
                mpi.recipe_id,
                TO_CHAR(mpi.meal_date, 'YYYY-MM-DD') AS meal_date,
                mpi.meal_type,
                mpi.planned_calories,
                mpi.is_switched,
                r.recipe_name,
                r.description,
                r.calories,
                r.protein,
                r.carbohydrates,
                r.fats,
                r.diet_type,
                r.cuisine,
                r.cooking_time,
                r.difficulty,
                r.image_url,
                r.created_by
             FROM meal_plan_items mpi
             JOIN meal_plans mp ON mpi.meal_plan_id = mp.meal_plan_id
             JOIN recipes r ON mpi.recipe_id = r.recipe_id
             WHERE mpi.meal_item_id = $1 AND mp.user_id = $2`,
            [mealItemId, req.user.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Meal item not found or does not belong to you"
            });
        }

        return res.status(200).json({
            success: true,
            item: result.rows[0]
        });
    } catch (error) {
        console.error("Get meal item error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching meal item"
        });
    }
};

// 6. Switch a meal plan item to an alternative recipe (customer only)
const switchMealItem = async (req, res) => {
    try {
        const mealItemId = Number(req.params.mealItemId);
        const newRecipeId = Number(req.body.new_recipe_id ?? req.body.recipe_id);

        if (!Number.isInteger(mealItemId) || mealItemId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid meal item ID"
            });
        }

        if (!Number.isInteger(newRecipeId) || newRecipeId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid replacement recipe"
            });
        }

        // Verify ownership of meal item and fetch creator of current recipe / assigned nutritionist
        const currentResult = await db.query(
            `SELECT
                mpi.meal_item_id,
                mpi.recipe_id AS old_recipe_id,
                r.created_by AS current_creator_id,
                u.assigned_nutritionist_id
             FROM meal_plan_items mpi
             JOIN meal_plans mp ON mpi.meal_plan_id = mp.meal_plan_id
             JOIN users u ON mp.user_id = u.user_id
             JOIN recipes r ON mpi.recipe_id = r.recipe_id
             WHERE mpi.meal_item_id = $1 AND mp.user_id = $2`,
            [mealItemId, req.user.userId]
        );

        if (currentResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Meal item not found or does not belong to you"
            });
        }

        const { assigned_nutritionist_id, current_creator_id } = currentResult.rows[0];
        const allowedCreator = assigned_nutritionist_id || current_creator_id;

        const newRecipeResult = await db.query(
            `SELECT recipe_id, recipe_name, calories, protein, carbohydrates,
                    fats, meal_type, diet_type, cuisine, cooking_time, difficulty, image_url
             FROM recipes
             WHERE recipe_id = $1 AND created_by = $2`,
            [newRecipeId, allowedCreator]
        );

        if (newRecipeResult.rows.length === 0) {
            return res.status(403).json({
                success: false,
                message: "Selected replacement recipe is not available from your nutritionist"
            });
        }

        const newRecipe = newRecipeResult.rows[0];

        const updateResult = await db.query(
            `UPDATE meal_plan_items
             SET recipe_id = $1,
                 planned_calories = $2,
                 is_switched = TRUE
             WHERE meal_item_id = $3
             RETURNING meal_item_id, meal_plan_id, recipe_id,
                       TO_CHAR(meal_date, 'YYYY-MM-DD') AS meal_date,
                       meal_type, planned_calories, is_switched`,
            [newRecipe.recipe_id, newRecipe.calories, mealItemId]
        );

        return res.status(200).json({
            success: true,
            message: `Meal switched to ${newRecipe.recipe_name}`,
            item: {
                ...updateResult.rows[0],
                recipe_name: newRecipe.recipe_name,
                calories: newRecipe.calories,
                protein: newRecipe.protein,
                carbohydrates: newRecipe.carbohydrates,
                fats: newRecipe.fats,
                diet_type: newRecipe.diet_type,
                cuisine: newRecipe.cuisine,
                cooking_time: newRecipe.cooking_time,
                difficulty: newRecipe.difficulty,
                image_url: newRecipe.image_url
            }
        });
    } catch (error) {
        console.error("Switch meal item error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while switching meal"
        });
    }
};

// 7. Update an existing meal plan (nutritionist only)
const updateMealPlan = async (req, res) => {
    const client = await db.connect();
    try {
        const mealPlanId = Number(req.params.mealPlanId);
        if (!Number.isInteger(mealPlanId) || mealPlanId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid meal plan ID"
            });
        }

        const { start_date, end_date, daily_calorie_target, items } = req.body;

        const nutritionistId = await getNutritionistId(client, req.user.userId);
        if (!nutritionistId) {
            return res.status(404).json({
                success: false,
                message: "Nutritionist profile not found"
            });
        }

        const existingResult = await client.query(
            `SELECT mp.meal_plan_id, mp.user_id,
                    TO_CHAR(mp.start_date, 'YYYY-MM-DD') AS start_date,
                    TO_CHAR(mp.end_date, 'YYYY-MM-DD') AS end_date,
                    mp.daily_calorie_target
             FROM meal_plans mp
             JOIN users u ON mp.user_id = u.user_id
             WHERE mp.meal_plan_id = $1
               AND u.assigned_nutritionist_id = $2`,
            [mealPlanId, nutritionistId]
        );

        if (existingResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Meal plan not found or not assigned to your customer"
            });
        }

        const existing = existingResult.rows[0];
        const nextStart = start_date ?? existing.start_date;
        const nextEnd = end_date ?? existing.end_date;
        const nextCalories =
            daily_calorie_target !== undefined
                ? Number(daily_calorie_target)
                : Number(existing.daily_calorie_target);

        if (!isValidDateString(nextStart) || !isValidDateString(nextEnd) || nextEnd < nextStart) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid dates with end date on or after start date"
            });
        }

        if (!Number.isInteger(nextCalories) || nextCalories <= 0) {
            return res.status(400).json({
                success: false,
                message: "Daily calorie target must be a positive whole number"
            });
        }

        let preparedItems = null;
        if (items !== undefined) {
            const validated = await validateAndPrepareItems(
                client,
                items,
                nutritionistId,
                nextStart,
                nextEnd
            );
            if (validated.error) {
                return res.status(400).json({
                    success: false,
                    message: validated.error
                });
            }
            preparedItems = validated.prepared;
        }

        await client.query("BEGIN");

        const updatedPlanResult = await client.query(
            `UPDATE meal_plans
             SET start_date = $1,
                 end_date = $2,
                 daily_calorie_target = $3
             WHERE meal_plan_id = $4
             RETURNING meal_plan_id, user_id,
                       TO_CHAR(start_date, 'YYYY-MM-DD') AS start_date,
                       TO_CHAR(end_date, 'YYYY-MM-DD') AS end_date,
                       daily_calorie_target`,
            [nextStart, nextEnd, nextCalories, mealPlanId]
        );

        if (preparedItems !== null) {
            await client.query(
                `DELETE FROM meal_plan_items WHERE meal_plan_id = $1`,
                [mealPlanId]
            );
            for (const item of preparedItems) {
                await client.query(
                    `INSERT INTO meal_plan_items
                     (meal_plan_id, recipe_id, meal_date, meal_type, planned_calories, is_switched)
                     VALUES ($1, $2, $3, $4, $5, FALSE)`,
                    [
                        mealPlanId,
                        item.recipe_id,
                        item.meal_date,
                        item.meal_type,
                        item.planned_calories
                    ]
                );
            }
        }

        await client.query("COMMIT");

        const updatedItems = await fetchPlanItems(client, mealPlanId);

        return res.status(200).json({
            success: true,
            message: "Meal plan updated successfully",
            mealPlan: updatedPlanResult.rows[0],
            items: updatedItems
        });
    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Update meal plan error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while updating meal plan"
        });
    } finally {
        client.release();
    }
};

// 8. Delete a meal plan (nutritionist only)
const deleteMealPlan = async (req, res) => {
    const client = await db.connect();
    try {
        const mealPlanId = Number(req.params.mealPlanId);
        if (!Number.isInteger(mealPlanId) || mealPlanId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid meal plan ID"
            });
        }

        const nutritionistId = await getNutritionistId(client, req.user.userId);
        if (!nutritionistId) {
            return res.status(404).json({
                success: false,
                message: "Nutritionist profile not found"
            });
        }

        await client.query("BEGIN");

        const ownership = await client.query(
            `SELECT mp.meal_plan_id
             FROM meal_plans mp
             JOIN users u ON mp.user_id = u.user_id
             WHERE mp.meal_plan_id = $1
               AND u.assigned_nutritionist_id = $2`,
            [mealPlanId, nutritionistId]
        );

        if (ownership.rows.length === 0) {
            await client.query("ROLLBACK");
            return res.status(404).json({
                success: false,
                message: "Meal plan not found or not assigned to your customer"
            });
        }

        await client.query(
            `DELETE FROM meal_plan_items WHERE meal_plan_id = $1`,
            [mealPlanId]
        );

        await client.query(
            `DELETE FROM meal_plans WHERE meal_plan_id = $1`,
            [mealPlanId]
        );

        await client.query("COMMIT");

        return res.status(200).json({
            success: true,
            message: "Meal plan deleted successfully"
        });
    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Delete meal plan error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while deleting meal plan"
        });
    } finally {
        client.release();
    }
};

module.exports = {
    createMealPlan,
    getNutritionistMealPlans,
    getCustomerMealPlans,
    getMyMealPlan,
    getMealItemById,
    switchMealItem,
    updateMealPlan,
    deleteMealPlan
};
