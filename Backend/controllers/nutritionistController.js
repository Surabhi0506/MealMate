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

// Get All Assigned Customers
const getAssignedCustomers = async (req, res) => {
    try {
        const userId = req.user.userId;

        const result = await db.query(
            `SELECT
                u.user_id,
                u.name,
                u.email,
                u.age,
                u.gender,
                u.height,
                u.weight,
                u.goal,
                u.diet_type,
                u.profile_completed
             FROM users u
             JOIN nutritionist_profiles n
                ON u.assigned_nutritionist_id = n.nutritionist_id
             WHERE n.user_id = $1
             AND u.role = 'customer'
             ORDER BY u.name ASC`,
            [userId]
        );

        res.status(200).json({
            message: "Assigned customers fetched successfully",
            totalCustomers: result.rows.length,
            customers: result.rows
        });

    } catch (error) {
        console.error("Get Assigned Customers Error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
// Get Individual Customer Details
const getCustomerDetails = async (req, res) => {
    try {
        const nutritionistUserId = req.user.userId;
        const customerId = req.params.customerId;

        const result = await db.query(
            `SELECT
                u.user_id,
                u.name,
                u.email,
                u.age,
                u.gender,
                u.height,
                u.weight,
                u.activity_level,
                u.goal,
                u.diet_type,
                u.allergies,
                u.likes,
                u.dislikes,
                u.preferred_cuisines,
                u.profile_completed
             FROM users u
             JOIN nutritionist_profiles n
                ON u.assigned_nutritionist_id = n.nutritionist_id
             WHERE u.user_id = $1
             AND n.user_id = $2
             AND u.role = 'customer'`,
            [customerId, nutritionistUserId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Customer not found or not assigned to you"
            });
        }

        res.status(200).json({
            message: "Customer details fetched successfully",
            customer: result.rows[0]
        });

    } catch (error) {
        console.error("Get Customer Details Error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = {
    getNutritionistProfile,
    updateNutritionistProfile,
    getAssignedCustomers,
    getCustomerDetails
};