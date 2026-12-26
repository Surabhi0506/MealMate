const db = require("../config/db");

// Safe columns list (never expose password_hash or reset tokens)
const SAFE_PROFILE_COLUMNS = `
    user_id, name, email, age, gender,
    height, weight, activity_level, goal,
    target_weight, goal_timeframe, goal_reason,
    diet_type, meals_per_day, allergies,
    likes, dislikes, preferred_cuisines,
    avoided_ingredients, assigned_nutritionist_id,
    profile_completed
`;

// Create or update customer profile
const updateProfile = async (req, res) => {
    try {
        const {
            age,
            gender,
            height,
            weight,
            activity_level,
            goal,
            diet_type,
            allergies,
            likes,
            dislikes,
            preferred_cuisines,
            target_weight,
            goal_timeframe,
            goal_reason,
            meals_per_day,
            avoided_ingredients
        } = req.body;

        // Convert arrays into comma-separated strings
        const toText = (value) => {
            if (Array.isArray(value)) {
                return value.map((v) => String(v).trim()).filter(Boolean).join(", ");
            }
            return value || "";
        };

        // Validate required fields
        if (
            !age ||
            !gender ||
            !height ||
            !weight ||
            !activity_level ||
            !goal ||
            !diet_type ||
            !target_weight ||
            !goal_reason ||
            !meals_per_day
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required profile fields"
            });
        }

        const numAge = Number(age);
        const numHeight = Number(height);
        const numWeight = Number(weight);
        const numTarget = Number(target_weight);

        if (
            !Number.isFinite(numAge) || numAge <= 0 || numAge > 120 ||
            !Number.isFinite(numHeight) || numHeight <= 0 ||
            !Number.isFinite(numWeight) || numWeight <= 0 ||
            !Number.isFinite(numTarget) || numTarget <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Age, height, weight, and target weight must be valid positive numbers"
            });
        }

        const result = await db.query(
            `UPDATE users
             SET age = $1,
                 gender = $2,
                 height = $3,
                 weight = $4,
                 activity_level = $5,
                 goal = $6,
                 diet_type = $7,
                 allergies = $8,
                 likes = $9,
                 dislikes = $10,
                 preferred_cuisines = $11,
                 target_weight = $12,
                 goal_timeframe = $13,
                 goal_reason = $14,
                 meals_per_day = $15,
                 avoided_ingredients = $16,
                 profile_completed = TRUE
             WHERE user_id = $17
             AND role = 'customer'
             RETURNING ${SAFE_PROFILE_COLUMNS}`,
            [
                numAge,
                gender,
                numHeight,
                numWeight,
                activity_level,
                goal,
                diet_type,
                toText(allergies),
                toText(likes),
                toText(dislikes),
                toText(preferred_cuisines),
                numTarget,
                goal_timeframe || "",
                goal_reason,
                meals_per_day,
                toText(avoided_ingredients),
                req.user.userId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile completed successfully",
            profile: result.rows[0]
        });

    } catch (error) {
        console.error("Profile update error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Profile update failed"
        });
    }
};

// Get customer profile
const getProfile = async (req, res) => {
    try {
        const result = await db.query(
            `SELECT ${SAFE_PROFILE_COLUMNS}
             FROM users
             WHERE user_id = $1
             AND role = 'customer'`,
            [req.user.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        return res.status(200).json({
            success: true,
            profile: result.rows[0]
        });

    } catch (error) {
        console.error("Get profile error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch profile"
        });
    }
};

// Get customer's assigned nutritionist
const getAssignedNutritionist = async (req, res) => {
    try {
        const result = await db.query(
            `SELECT
                nu.user_id,
                nu.name,
                nu.email,
                np.nutritionist_id,
                np.specialization,
                np.experience_years,
                np.bio,
                np.is_verified,
                np.created_at
             FROM users cu
             LEFT JOIN nutritionist_profiles np
                ON cu.assigned_nutritionist_id = np.nutritionist_id
             LEFT JOIN users nu
                ON np.user_id = nu.user_id
             WHERE cu.user_id = $1
             AND cu.role = 'customer'`,
            [req.user.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        const row = result.rows[0];
        const nutritionist = row.nutritionist_id ? row : null;

        return res.status(200).json({
            success: true,
            message: nutritionist
                ? "Assigned nutritionist fetched successfully"
                : "No nutritionist is assigned to your account yet",
            nutritionist
        });

    } catch (error) {
        console.error("Get assigned nutritionist error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch assigned nutritionist"
        });
    }
};

module.exports = {
    updateProfile,
    getProfile,
    getAssignedNutritionist
};
