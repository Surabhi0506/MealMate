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
        const customerId = Number(req.params.customerId);

        if (!Number.isInteger(customerId) || customerId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid customer ID"
            });
        }

        const result = await db.query(
            `SELECT
                u.user_id,
                u.name,
                u.email,
                u.age,
                u.gender,
                u.height,
                u.weight,
                u.target_weight,
                u.activity_level,
                u.goal,
                u.goal_timeframe,
                u.goal_reason,
                u.diet_type,
                u.meals_per_day,
                u.allergies,
                u.likes,
                u.dislikes,
                u.preferred_cuisines,
                u.avoided_ingredients,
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

// Assign an existing unassigned customer to the logged-in nutritionist (by Customer ID + Name)
const assignCustomer = async (req, res) => {
    try {
        const nutritionistUserId = req.user.userId;
        const rawCustomerId = req.body.customer_id ?? req.body.customerId;
        const rawName = req.body.name;

        const customerId = Number(rawCustomerId);
        if (!Number.isInteger(customerId) || customerId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid numeric Customer ID"
            });
        }

        if (typeof rawName !== "string" || !rawName.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter the customer's full name"
            });
        }

        const cleanName = rawName.trim();

        // Find logged-in nutritionist's profile ID
        const nutResult = await db.query(
            `SELECT nutritionist_id
             FROM nutritionist_profiles
             WHERE user_id = $1`,
            [nutritionistUserId]
        );

        if (nutResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Nutritionist profile not found"
            });
        }

        const nutritionistId = nutResult.rows[0].nutritionist_id;

        // Look up the target customer
        const custResult = await db.query(
            `SELECT user_id, name, email, assigned_nutritionist_id
             FROM users
             WHERE user_id = $1
             AND role = 'customer'`,
            [customerId]
        );

        if (custResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: `No customer found with Customer ID #${customerId}`
            });
        }

        const targetCustomer = custResult.rows[0];

        // Verify name matches (case-insensitive, trimmed)
        if (targetCustomer.name.trim().toLowerCase() !== cleanName.toLowerCase()) {
            return res.status(400).json({
                success: false,
                message: "Customer ID and Name do not match. Please double-check both details."
            });
        }

        // Prevent duplicate or cross-nutritionist conflicts
        if (targetCustomer.assigned_nutritionist_id === nutritionistId) {
            return res.status(409).json({
                success: false,
                message: `${targetCustomer.name} is already assigned to you.`
            });
        }

        if (targetCustomer.assigned_nutritionist_id !== null) {
            return res.status(409).json({
                success: false,
                message: `${targetCustomer.name} is already assigned to another nutritionist and cannot be added.`
            });
        }

        // Atomic conditional update so concurrent requests cannot conflict
        const updateResult = await db.query(
            `UPDATE users
             SET assigned_nutritionist_id = $1
             WHERE user_id = $2
               AND role = 'customer'
               AND LOWER(TRIM(name)) = LOWER(TRIM($3))
               AND assigned_nutritionist_id IS NULL
             RETURNING
                user_id,
                name,
                email,
                age,
                gender,
                height,
                weight,
                goal,
                diet_type,
                profile_completed,
                assigned_nutritionist_id`,
            [nutritionistId, customerId, cleanName]
        );

        if (updateResult.rows.length === 0) {
            return res.status(409).json({
                success: false,
                message: "This customer was just assigned to another nutritionist. Please refresh and try again."
            });
        }

        return res.status(200).json({
            success: true,
            message: `${updateResult.rows[0].name} (ID #${updateResult.rows[0].user_id}) has been added to your customers!`,
            customer: updateResult.rows[0]
        });

    } catch (error) {
        console.error("Assign Customer Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while adding customer"
        });
    }
};

// Unassign a customer (ONLY allowed for the customer's currently assigned nutritionist)
const unassignCustomer = async (req, res) => {
    try {
        const nutritionistUserId = req.user.userId;
        const customerId = Number(req.params.customerId);

        if (!Number.isInteger(customerId) || customerId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid customer ID"
            });
        }

        const nutResult = await db.query(
            `SELECT nutritionist_id
             FROM nutritionist_profiles
             WHERE user_id = $1`,
            [nutritionistUserId]
        );

        if (nutResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Nutritionist profile not found"
            });
        }

        const nutritionistId = nutResult.rows[0].nutritionist_id;

        const result = await db.query(
            `UPDATE users
             SET assigned_nutritionist_id = NULL
             WHERE user_id = $1
               AND role = 'customer'
               AND assigned_nutritionist_id = $2
             RETURNING user_id, name`,
            [customerId, nutritionistId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer not found or not assigned to you"
            });
        }

        return res.status(200).json({
            success: true,
            message: `${result.rows[0].name} has been removed from your customer list.`,
            customer: result.rows[0]
        });

    } catch (error) {
        console.error("Unassign Customer Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while removing customer"
        });
    }
};

module.exports = {
    getNutritionistProfile,
    updateNutritionistProfile,
    getAssignedCustomers,
    getCustomerDetails,
    assignCustomer,
    unassignCustomer
};