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

module.exports = {
    getNutritionistProfile
};