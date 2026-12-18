
const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const transporter = require("../config/email");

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


const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email is required."
            });
        }

        // Find the user
        const result = await db.query(
            "SELECT user_id FROM users WHERE LOWER(email) = LOWER($1)",
            [email]
        );

        // Always return the same response if the email is not registered
        const message =
            "If an account exists with this email, a password reset link has been sent.";

        if (result.rows.length === 0) {
            return res.status(200).json({ message });
        }

        const userId = result.rows[0].user_id;

        // Generate a secure random token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Store only the hashed token in the database
        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        // Token expires after 15 minutes
        const expiry = new Date(Date.now() + 15 * 60 * 1000);

        await db.query(
            `UPDATE users
             SET reset_token_hash = $1,
                 reset_token_expires = $2
             WHERE user_id = $3`,
            [hashedToken, expiry, userId]
        );

        // Create the reset link
        const resetLink =
            `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

        // Send the reset email
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "MealMate - Reset Your Password",
            html: `
                <h2>Password Reset Request</h2>
                <p>We received a request to reset your MealMate password.</p>
                <p>Click the button below to create a new password:</p>
                <a href="${resetLink}"
                   style="background-color:#8b7cc8;
                   color:white;
                   padding:12px 20px;
                   text-decoration:none;
                   border-radius:6px;">
                   Reset Password
                </a>
                <p>This link expires in 15 minutes.</p>
                <p>If you did not request this, you can ignore this email.</p>
            `
        });

        return res.status(200).json({ message });

    } catch (error) {
        console.error("Forgot password error:", error);

        return res.status(500).json({
            message: "Unable to process your request. Please try again."
        });
    }
};


// ================= EXPORT FUNCTIONS =================

module.exports = {registerUser, loginUser, forgotPassword};