import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { apiRequest } from "../utils/api";
import "./ResetPassword.css";

function EyeToggleIcon({ visible }) {
    return visible ? (
        <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
            <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
    ) : (
        <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    );
}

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
            {/* Left Image Panel */}
            <div className="reset-image-section">
                <img
                    src="https://images.unsplash.com/photo-1622597467836-f3285f2131b8?q=80&w=1000&auto=format&fit=crop"
                    alt="Fresh healthy smoothie"
                />
                <div className="reset-image-overlay">
                    <div className="reset-overlay-card">
                        <span className="reset-overlay-badge">
                            ACCOUNT SECURITY
                        </span>
                        <h2>Fresh start, secure account.</h2>
                        <p>
                            Choose a strong new password to keep your personalized
                            meal plans and profile safely protected.
                        </p>
                    </div>
                </div>
            </div>

            {/* Right Form Panel */}
            <div className="reset-form-section">
                <div className="reset-container">
                    <Link to="/" className="reset-logo">
                        <span className="reset-logo-mark" aria-hidden="true">
                            <svg
                                viewBox="0 0 24 24"
                                width="20"
                                height="20"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                            </svg>
                        </span>
                        <span>MealMate</span>
                    </Link>

                    <div className="reset-icon" aria-hidden="true">
                        <svg
                            viewBox="0 0 24 24"
                            width="26"
                            height="26"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <rect x="4" y="11" width="16" height="10" rx="2" />
                            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                            <circle cx="12" cy="16" r="1" fill="currentColor" />
                        </svg>
                    </div>

                    <h1>Reset Your Password</h1>

                    <p className="reset-subtitle">
                        Create a new password for your account. Make sure it&apos;s
                        at least 8 characters and secure.
                    </p>

                    <form className="reset-form" onSubmit={handleSubmit}>
                        {/* New Password */}
                        <div className="reset-field">
                            <label htmlFor="new-password">
                                New Password <span>*</span>
                            </label>

                            <div className="reset-input-wrapper">
                                <svg
                                    viewBox="0 0 24 24"
                                    width="19"
                                    height="19"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <rect x="3" y="10" width="18" height="11" rx="2" />
                                    <path d="M7 10V7a5 5 0 0 1 10 0v3" />
                                </svg>

                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="new-password"
                                    placeholder="At least 8 characters"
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
                                    <EyeToggleIcon visible={showPassword} />
                                </button>
                            </div>
                        </div>

                        {/* Confirm Password */}
                        <div className="reset-field">
                            <label htmlFor="confirm-password">
                                Confirm New Password <span>*</span>
                            </label>

                            <div className="reset-input-wrapper">
                                <svg
                                    viewBox="0 0 24 24"
                                    width="19"
                                    height="19"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <rect x="3" y="10" width="18" height="11" rx="2" />
                                    <path d="M7 10V7a5 5 0 0 1 10 0v3" />
                                </svg>

                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    id="confirm-password"
                                    placeholder="Re-enter your new password"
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
                                    <EyeToggleIcon visible={showConfirmPassword} />
                                </button>
                            </div>
                        </div>

                        {error && (
                            <p className="reset-alert reset-alert-error" role="alert">
                                {error}
                            </p>
                        )}

                        {success && (
                            <p className="reset-alert reset-alert-success" role="status">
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

                    <div className="reset-links-row">
                        <Link to="/login" className="reset-back-link">
                            ← Back to Login
                        </Link>
                        <Link to="/" className="reset-back-link muted">
                            Back to Home
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ResetPassword;
