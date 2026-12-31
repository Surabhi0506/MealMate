import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Signup.css";

function Signup() {
    const [showPassword, setShowPassword] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("customer");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleSignup = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/auth/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        password,
                        role
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed");
            }

            sessionStorage.setItem("token", data.token);
            sessionStorage.setItem(
                "mealMateUser",
                JSON.stringify(data.user)
            );

            sessionStorage.removeItem("profileCompleted");

            if (role === "customer") {
                navigate("/profile/personal-info");
            } else {
                sessionStorage.setItem(
                    "nutritionistId",
                    data.nutritionistId
                );

                navigate("/nutritionist/dashboard");
            }

        } catch (error) {
            setError(error.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="signup-page">
            <div className="signup-image-section">
                <img
                    src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
                    alt="Fresh healthy salad bowl"
                />
                <div className="signup-image-overlay">
                    <div className="signup-overlay-card">
                        <span className="signup-overlay-badge">
                            PERSONALISED NUTRITION
                        </span>
                        <h2>Eat well. Feel like yourself.</h2>
                        <p>
                            Connect with your nutritionist, get tailored weekly meal
                            plans, and build healthier habits every day.
                        </p>
                    </div>
                </div>
            </div>

            <div className="signup-form-section">
                <div className="signup-container">
                    <Link to="/" className="signup-logo">
                        <span className="signup-logo-mark" aria-hidden="true">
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

                    <h1>Create your account</h1>

                    <p className="signup-subtitle">
                        Tell us a little about yourself, and we&apos;ll take it from there.
                    </p>

                    <div className="signup-toggle">
                        <Link to="/login">Login</Link>
                        <Link to="/signup" className="active">
                            Sign Up
                        </Link>
                    </div>

                    <form className="signup-form" onSubmit={handleSignup}>
                        <div className="signup-field">
                            <label htmlFor="name">Your Name</label>
                            <input
                                type="text"
                                id="name"
                                placeholder="Enter your full name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="signup-field">
                            <label htmlFor="email">Email Address</label>
                            <input
                                type="email"
                                id="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="signup-field">
                            <label htmlFor="password">Password</label>
                            <div className="signup-password">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    placeholder="At least 8 characters"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength="8"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label="Toggle password visibility"
                                >
                                    {showPassword ? (
                                        <svg
                                            viewBox="0 0 24 24"
                                            width="20"
                                            height="20"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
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
                                        >
                                            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                                            <circle cx="12" cy="12" r="3" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="signup-field">
                            <label htmlFor="role">Register as</label>
                            <select
                                id="role"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                required
                            >
                                <option value="customer">Customer</option>
                                <option value="nutritionist">Nutritionist</option>
                            </select>
                        </div>

                        {error && (
                            <p className="signup-error" role="alert">
                                {error}
                            </p>
                        )}

                        <div className="signup-button-container">
                            <Link to="/" className="back-home">
                                ← Back to Home
                            </Link>

                            <button
                                type="submit"
                                className="signup-button"
                                disabled={loading}
                            >
                                {loading ? "Creating Account..." : "Create Account"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Signup;
