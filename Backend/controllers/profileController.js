
const db = require("../config/db");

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
                return value.join(", ");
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
             RETURNING *`,
            [
                age,
                gender,
                height,
                weight,
                activity_level,
                goal,
                diet_type,
                toText(allergies),
                toText(likes),
                toText(dislikes),
                toText(preferred_cuisines),
                target_weight,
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
            `SELECT user_id, name, email, age, gender,
                    height, weight, activity_level, goal,
                    diet_type, allergies, likes, dislikes,
                    preferred_cuisines, profile_completed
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

        res.status(200).json({
            success: true,
            profile: result.rows[0]
        });

    } catch (error) {
        console.error("Get profile error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch profile"
        });
    }
};

module.exports = {
    updateProfile,
    getProfile
};
