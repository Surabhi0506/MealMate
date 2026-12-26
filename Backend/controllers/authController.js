const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const transporter = require("../config/email");

// ==========================================
// REGISTER USER
// ==========================================


const registerUser = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            role,
            nutritionistId
        } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        if (!["customer", "nutritionist"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role"
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const existingUser = await db.query(
            "SELECT user_id FROM users WHERE LOWER(email) = $1",
            [cleanEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        // Register nutritionist
        if (role === "nutritionist") {
            const result = await db.query(
                `INSERT INTO users
                (name, email, password_hash, role)
                VALUES ($1, $2, $3, $4)
                RETURNING user_id, name, email, role`,
                [name, cleanEmail, passwordHash, role]
            );

            const user = result.rows[0];

            const profileResult = await db.query(
                `INSERT INTO nutritionist_profiles (user_id)
                 VALUES ($1)
                 RETURNING nutritionist_id`,
                [user.user_id]
            );

            const token = jwt.sign(
                {
                    userId: user.user_id,
                    role: user.role
                },
                process.env.JWT_SECRET,
                { expiresIn: "1d" }
            );

            return res.status(201).json({
                success: true,
                message: "Nutritionist registered successfully",
                token,
                user,
                nutritionistId: profileResult.rows[0].nutritionist_id
            });
        }

        // Register customer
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
            RETURNING user_id, name, email, role, profile_completed`,
            [name, cleanEmail, passwordHash, role, assignedNutritionistId]
        );

        const user = result.rows[0];

        const token = jwt.sign(
            {
                userId: user.user_id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(201).json({
            success: true,
            message: "Customer registered successfully",
            token,
            user
        });

    } catch (error) {
        console.error("Registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};

// ==========================================
// LOGIN USER
// ==========================================

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const result = await db.query(
            `SELECT *
             FROM users
             WHERE LOWER(email) = $1`,
            [cleanEmail]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const user = result.rows[0];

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
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};


// ==========================================
// FORGOT PASSWORD
// ==========================================

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || typeof email !== "string") {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        console.log("Forgot password request received");

        // Check email configuration
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.error("Email environment variables are missing");

            return res.status(500).json({
                success: false,
                message: "Email service is not configured"
            });
        }

        // Find registered user
        const result = await db.query(
            `SELECT user_id, email
             FROM users
             WHERE LOWER(email) = $1`,
            [cleanEmail]
        );

        const message =
            "If an account exists with this email, a password reset link has been sent.";

        // Do not reveal whether an email is registered
        if (result.rows.length === 0) {
            console.log("No registered account found for this request");
            return res.status(200).json({
                success: true,
                message
            });
        }

        const user = result.rows[0];

        // Generate secure random token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Hash token before storing it
        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        // Token expires after 15 minutes
        const expiry = new Date(Date.now() + 15 * 60 * 1000);

        // Save token in database
        await db.query(
            `UPDATE users
             SET reset_token_hash = $1,
                 reset_token_expires = $2
             WHERE user_id = $3`,
            [hashedToken, expiry, user.user_id]
        );

        // Create reset link
        const frontendUrl = process.env.FRONTEND_URL;

        if (!frontendUrl) {
            throw new Error("FRONTEND_URL is missing in .env");
        }

        const resetLink =
            `${frontendUrl}/reset-password?token=${resetToken}`;

        console.log("Registered account found");
        console.log("Sending password reset email...");

        // Send email
        const info = await transporter.sendMail({
            from: `"MealMate" <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: "MealMate - Reset Your Password",
            html: `
                <div style="
                    font-family: Arial, sans-serif;
                    padding: 20px;
                    color: #333;
                ">
                    <h2>Password Reset Request</h2>

                    <p>
                        We received a request to reset your
                        MealMate password.
                    </p>

                    <p>
                        Click the button below to create a new password:
                    </p>

                    <a href="${resetLink}" style="
                        display: inline-block;
                        background-color: #8b7cc8;
                        color: white;
                        padding: 12px 20px;
                        text-decoration: none;
                        border-radius: 6px;
                    ">
                        Reset Password
                    </a>

                    <p>This link expires in 15 minutes.</p>

                    <p>
                        If you did not request this, you can ignore
                        this email.
                    </p>
                </div>
            `
        });

        console.log("Email recipient:", user.email);
        console.log("Accepted:", info.accepted);
        console.log("Rejected:", info.rejected);
        console.log("SMTP response:", info.response);
        console.log("Message ID:", info.messageId);

        // Verify that SMTP accepted the recipient
        if (!info.accepted || info.accepted.length === 0) {
            throw new Error("SMTP did not accept the recipient");
        }

        console.log("Password reset email accepted by SMTP");

        return res.status(200).json({
            success: true,
            message
        });

    } catch (error) {
        console.error("Forgot password error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to send password reset email. Please try again."
        });
    }
};


// ==========================================
// RESET PASSWORD
// ==========================================

const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Token and new password are required."
            });
        }

        if (
            typeof newPassword !== "string" ||
            newPassword.length < 8
        ) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long."
            });
        }

        // Hash received token
        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find valid, unexpired token
        const result = await db.query(
            `SELECT user_id
             FROM users
             WHERE reset_token_hash = $1
             AND reset_token_expires > NOW()`,
            [hashedToken]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset link."
            });
        }

        const userId = result.rows[0].user_id;

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password and clear reset token
        const updateResult = await db.query(
            `UPDATE users
             SET password_hash = $1,
                 reset_token_hash = NULL,
                 reset_token_expires = NULL
             WHERE user_id = $2
             AND reset_token_hash = $3
             AND reset_token_expires > NOW()
             RETURNING user_id`,
            [hashedPassword, userId, hashedToken]
        );

        if (updateResult.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset link."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. You can now log in."
        });

    } catch (error) {
        console.error("Reset password error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to reset password. Please try again."
        });
    }
};


// ==========================================
// CHANGE PASSWORD (AUTHENTICATED)
// ==========================================

const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Current password and new password are required."
            });
        }

        if (typeof newPassword !== "string" || newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 8 characters long."
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from your current password."
            });
        }

        const result = await db.query(
            `SELECT user_id, password_hash
             FROM users
             WHERE user_id = $1`,
            [req.user.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            result.rows[0].password_hash
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await db.query(
            `UPDATE users
             SET password_hash = $1
             WHERE user_id = $2`,
            [hashedPassword, req.user.userId]
        );

        return res.status(200).json({
            success: true,
            message: "Password updated successfully."
        });

    } catch (error) {
        console.error("Change password error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to change password. Please try again."
        });
    }
};


// ==========================================
// EXPORT FUNCTIONS
// ==========================================

module.exports = {
    registerUser,
    loginUser,
    forgotPassword,
    resetPassword,
    changePassword
};
