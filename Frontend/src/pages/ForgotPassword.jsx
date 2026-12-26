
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

            {/* Navbar */}
            <header className="forgot-navbar">

                <Link to="/" className="forgot-logo">
                    MealMate
                </Link>

                <nav className="forgot-nav-links">
                    <Link to="/">Home</Link>
                    <a href="/#about">About Us</a>
                    <a href="/#how-it-works">How It Works</a>
                </nav>

                <Link to="/" className="forgot-home-button">
                    Back to Home
                </Link>

            </header>

            {/* Main Content */}
            <div className="forgot-main">

                {/* Left Image */}
                <div className="forgot-image-section">
                    <img
                        src="https://images.unsplash.com/photo-1622597467836-f3285f2131b8?q=80&w=1000&auto=format&fit=crop"
                        alt="Fresh healthy smoothie"
                    />
                </div>

                {/* Right Form */}
                <div className="forgot-form-section">

                    <div className="forgot-container">

                        {/* Lock Icon */}
                        <div className="forgot-icon">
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
                            </svg>
                        </div>

                        <h1>Forgot Password?</h1>

                        <p className="forgot-subtitle">
                            No worries! Enter your registered email and we’ll
                            send you a link to reset your password.
                        </p>

                        <form onSubmit={handleSubmit}>

                            <label htmlFor="forgot-email">
                                Email Address <span>*</span>
                            </label>

                            <div className="forgot-input-wrapper">

                                <svg
                                    viewBox="0 0 24 24"
                                    width="24"
                                    height="24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <rect x="3" y="5" width="18" height="14" rx="2" />
                                    <path d="m3 7 9 6 9-6" />
                                </svg>

                                <input
                                    type="email"
                                    id="forgot-email"
                                    placeholder="Enter your email address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />

                            </div>

                            {error && (
                                <p style={{ color: "#c84257", fontSize: "0.9rem", marginBottom: "12px" }}>
                                    {error}
                                </p>
                            )}

                            {success && (
                                <p style={{ color: "#24785d", fontSize: "0.9rem", marginBottom: "12px" }}>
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

                        <Link to="/login" className="forgot-back-login">
                            <span>←</span> Back to Login
                        </Link>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default ForgotPassword;
