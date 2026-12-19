const db = require("../config/db");

// Get Nutritionist Profile
const getNutritionistProfile = async (req, res) => {
    try {
        const userId = req.user.userId;

        const result = await db.query(
            `SELECT 
                u.user_id,
                u.name,
                u.email,
                n.nutritionist_id,
                n.specialization,
                n.experience_years,
                n.bio,
                n.is_verified
            FROM users u
            JOIN nutritionist_profiles n
            ON u.user_id = n.user_id
            WHERE u.user_id = $1
            AND u.role = 'nutritionist'`,
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Nutritionist profile not found"
            });
        }

        res.status(200).json({
            message: "Nutritionist profile fetched successfully",
            profile: result.rows[0]
        });

    } catch (error) {
        console.error("Get Nutritionist Profile Error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
// Update Nutritionist Profile
const updateNutritionistProfile = async (req, res) => {
    try {
        const userId = req.user.userId;

        const {
            specialization,
            experience_years,
            bio
        } = req.body;

        // Check if at least one field is provided
        if (
            specialization === undefined &&
            experience_years === undefined &&
            bio === undefined
        ) {
            return res.status(400).json({
                message: "Please provide at least one field to update"
            });
        }

        // Validate experience
        if (
            experience_years !== undefined &&
            (!Number.isFinite(Number(experience_years)) ||
             Number(experience_years) < 0)
        ) {
            return res.status(400).json({
                message: "Experience must be a valid non-negative number"
            });
        }

        const result = await db.query(
            `UPDATE nutritionist_profiles
             SET
                specialization = COALESCE($1, specialization),
                experience_years = COALESCE($2, experience_years),
                bio = COALESCE($3, bio)
             WHERE user_id = $4
             RETURNING nutritionist_id, specialization,
                       experience_years, bio, is_verified`,
            [
                specialization ?? null,
                experience_years ?? null,
                bio ?? null,
                userId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Nutritionist profile not found"
            });
        }

        res.status(200).json({
            message: "Nutritionist profile updated successfully",
            profile: result.rows[0]
        });

    } catch (error) {
        console.error("Update Nutritionist Profile Error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = {
    getNutritionistProfile,
    updateNutritionistProfile
};