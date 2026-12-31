
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { apiRequest } from "../utils/api";
import "./ResetPassword.css";

function ResetPassword() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!token) {
            setError("Missing or invalid password reset token. Please request a new reset link.");
            return;
        }

        if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match. Please try again.");
            return;
        }

        try {
            setLoading(true);
            const data = await apiRequest("/api/auth/reset-password", {
                method: "POST",
                auth: false,
                body: { token, newPassword: password }
            });
            setSuccess(data.message || "Password reset successfully! Redirecting to login...");
            setTimeout(() => navigate("/login"), 1500);
        } catch (err) {
            setError(err.message || "Unable to reset password. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="reset-page">

            {/* Navbar */}
            <header className="reset-navbar">

                <Link to="/" className="reset-logo">
                    MealMate
                </Link>

                <nav className="reset-nav-links">
                    <Link to="/">Home</Link>
                    <a href="/#about">About Us</a>
                    <a href="/#how-it-works">How It Works</a>
                </nav>

                <Link to="/" className="reset-home-button">
                    Back to Home
                </Link>

            </header>

            {/* Main Content */}
            <div className="reset-main">

                {/* Left Image */}
                <div className="reset-image-section">
                    <img
                        src="https://images.unsplash.com/photo-1622597467836-f3285f2131b8?q=80&w=1000&auto=format&fit=crop"
                        alt="Fresh healthy smoothie"
                    />
                </div>

                {/* Right Form */}
                <div className="reset-form-section">

                    <div className="reset-container">

                        {/* Reset Icon */}
                        <div className="reset-icon">
                            <svg
                                viewBox="0 0 48 48"
                                width="48"
                                height="48"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <rect x="9" y="21" width="30" height="23" rx="4" />
                                <path d="M15 21V14a9 9 0 0 1 18 0v7" />
                                <path d="M24 29v7" />
                            </svg>
                        </div>

                        <h1>Reset Your Password</h1>

                        <p className="reset-subtitle">
                            Create a new password for your account.
                            Make sure it's strong and secure.
                        </p>

                        <form onSubmit={handleSubmit}>

                            {/* New Password */}
                            <label htmlFor="new-password">
                                New Password <span>*</span>
                            </label>

                            <div className="reset-input-wrapper">

                                <svg
                                    viewBox="0 0 24 24"
                                    width="23"
                                    height="23"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <rect x="3" y="10" width="18" height="11" rx="2" />
                                    <path d="M7 10V7a5 5 0 0 1 10 0v3" />
                                </svg>

                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="new-password"
                                    placeholder="Enter new password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />

                                <button
                                    type="button"
                                    className="reset-eye-button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label="Toggle new password visibility"
                                >
                                    {showPassword ? "🙈" : "👁"}
                                </button>

                            </div>

                            {/* Confirm Password */}
                            <label htmlFor="confirm-password">
                                Confirm New Password <span>*</span>
                            </label>

                            <div className="reset-input-wrapper">

                                <svg
                                    viewBox="0 0 24 24"
                                    width="23"
                                    height="23"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <rect x="3" y="10" width="18" height="11" rx="2" />
                                    <path d="M7 10V7a5 5 0 0 1 10 0v3" />
                                </svg>

                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    id="confirm-password"
                                    placeholder="Confirm new password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                />

                                <button
                                    type="button"
                                    className="reset-eye-button"
                                    onClick={() =>
                                        setShowConfirmPassword(!showConfirmPassword)
                                    }
                                    aria-label="Toggle confirm password visibility"
                                >
                                    {showConfirmPassword ? "🙈" : "👁"}
                                </button>

                            </div>

                            {error && (
                                <p className="reset-error">{error}</p>
                            )}

                            {success && (
                                <p style={{ color: "#24785d", fontSize: "0.9rem", marginBottom: "12px" }}>
                                    {success}
                                </p>
                            )}

                            <button
                                type="submit"
                                className="reset-submit-button"
                                disabled={loading}
                            >
                                {loading ? "Resetting..." : "Reset Password"}
                            </button>

                        </form>

                        <Link to="/login" className="reset-back-login">
                            <span>←</span> Back to Login
                        </Link>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default ResetPassword;
