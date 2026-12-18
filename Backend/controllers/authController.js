
const db = require("../config/db");
const bcrypt = require("bcrypt");

const jwt = require("jsonwebtoken");

// Register a new user
const registerUser = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            role,
            nutritionistId
        } = req.body;

        // 1. Check required fields
        if (!name || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        // 2. Validate role
        if (!["customer", "nutritionist"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role"
            });
        }

        // 3. Check if email already exists
        const existingUser = await db.query(
            "SELECT user_id FROM users WHERE email = $1",
            [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // 4. Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // 5. Register nutritionist
        if (role === "nutritionist") {
            const result = await db.query(
                `INSERT INTO users
                (name, email, password_hash, role)
                VALUES ($1, $2, $3, $4)
                RETURNING user_id, name, email, role`,
                [name, email, passwordHash, role]
            );

            const user = result.rows[0];

            const profileResult = await db.query(
                `INSERT INTO nutritionist_profiles (user_id)
                 VALUES ($1)
                 RETURNING nutritionist_id`,
                [user.user_id]
            );

            return res.status(201).json({
                success: true,
                message: "Nutritionist registered successfully",
                user,
                nutritionistId: profileResult.rows[0].nutritionist_id
            });
        }

        // 6. Register customer
        let assignedNutritionistId = null;

        if (nutritionistId) {
            const nutritionist = await db.query(
                `SELECT nutritionist_id
                 FROM nutritionist_profiles
                 WHERE nutritionist_id = $1`,
                [nutritionistId]
            );

            if (nutritionist.rows.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Nutritionist ID"
                });
            }

            assignedNutritionistId = nutritionistId;
        }

        const result = await db.query(
            `INSERT INTO users
            (name, email, password_hash, role, assigned_nutritionist_id)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING user_id, name, email, role`,
            [name, email, passwordHash, role, assignedNutritionistId]
        );

        return res.status(201).json({
            success: true,
            message: "Customer registered successfully",
            user: result.rows[0]
        });

    } catch (error) {
        console.error("Registration error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};

// ================= LOGIN USER =================

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Find user
        const result = await db.query(
            `SELECT *
            FROM users
            WHERE LOWER(email) = LOWER($1)`,
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const user = result.rows[0];

        // Verify password
        const isMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                userId: user.user_id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        // Send response
        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                user_id: user.user_id,
                name: user.name,
                email: user.email,
                role: user.role,
                profile_completed: user.profile_completed
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};


// ================= EXPORT FUNCTIONS =================

module.exports = {registerUser, loginUser};