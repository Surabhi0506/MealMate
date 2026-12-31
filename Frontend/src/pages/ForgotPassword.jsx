import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../utils/api";
import "./ForgotPassword.css";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        try {
            setLoading(true);
            const data = await apiRequest("/api/auth/forgot-password", {
                method: "POST",
                auth: false,
                body: { email: email.trim() }
            });
            setSuccess(
                data.message ||
                    "If an account exists with this email, a password reset link has been sent."
            );
        } catch (err) {
            setError(err.message || "Unable to send password reset email.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="forgot-page">
            {/* Left Image Panel */}
            <div className="forgot-image-section">
                <img
                    src="https://images.unsplash.com/photo-1622597467836-f3285f2131b8?q=80&w=1000&auto=format&fit=crop"
                    alt="Fresh healthy smoothie"
                />
                <div className="forgot-image-overlay">
                    <div className="forgot-overlay-card">
                        <span className="forgot-overlay-badge">
                            ACCOUNT RECOVERY
                        </span>
                        <h2>We&apos;ve got you covered.</h2>
                        <p>
                            Get back into your MealMate account in seconds and stay on
                            track with your personalized weekly plans.
                        </p>
                    </div>
                </div>
            </div>

            {/* Right Form Panel */}
            <div className="forgot-form-section">
                <div className="forgot-container">
                    <Link to="/" className="forgot-logo">
                        <span className="forgot-logo-mark" aria-hidden="true">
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

                    <div className="forgot-icon" aria-hidden="true">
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
                        </svg>
                    </div>

                    <h1>Forgot Password?</h1>

                    <p className="forgot-subtitle">
                        No worries! Enter your registered email and we&apos;ll send
                        you a link to reset your password.
                    </p>

                    <form className="forgot-form" onSubmit={handleSubmit}>
                        <div className="forgot-field">
                            <label htmlFor="forgot-email">
                                Email Address <span>*</span>
                            </label>

                            <div className="forgot-input-wrapper">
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
                                    <rect x="3" y="5" width="18" height="14" rx="2" />
                                    <path d="m3 7 9 6 9-6" />
                                </svg>

                                <input
                                    type="email"
                                    id="forgot-email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {error && (
                            <p className="forgot-alert forgot-alert-error" role="alert">
                                {error}
                            </p>
                        )}

                        {success && (
                            <p className="forgot-alert forgot-alert-success" role="status">
                                {success}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="forgot-submit-button"
                            disabled={loading}
                        >
                            {loading ? "Sending..." : "Send Reset Link"}
                        </button>
                    </form>

                    <div className="forgot-links-row">
                        <Link to="/login" className="forgot-back-link">
                            ← Back to Login
                        </Link>
                        <Link to="/" className="forgot-back-link muted">
                            Back to Home
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;
