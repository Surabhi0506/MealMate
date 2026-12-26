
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
            preferred_cuisines
        } = req.body;

        // Check required profile fields
        if (
            !age ||
            !gender ||
            !height ||
            !weight ||
            !activity_level ||
            !goal ||
            !diet_type
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required profile fields"
            });
        }

        // Update customer profile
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
                 profile_completed = TRUE
             WHERE user_id = $12
             AND role = 'customer'
             RETURNING user_id, name, email, age, gender,
                       height, weight, activity_level, goal,
                       diet_type, allergies, likes, dislikes,
                       preferred_cuisines, profile_completed`,
            [
                age,
                gender,
                height,
                weight,
                activity_level,
                goal,
                diet_type,
                allergies || "",
                likes || "",
                dislikes || "",
                preferred_cuisines || "",
                req.user.userId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Profile completed successfully",
            profile: result.rows[0]
        });

    } catch (error) {
        console.error("Profile update error:", error.message);

        res.status(500).json({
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
