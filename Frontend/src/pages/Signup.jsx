
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Signup.css";

function Signup() {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="signup-page">

            <div className="signup-image-section">
                <img
                    src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
                    alt="Fresh chicken salad bowl"
                />
            </div>

            <div className="signup-form-section">
                <div className="signup-container">

                    <Link to="/" className="signup-logo">
                        MealMate
                    </Link>

                    <h1>Your Goals, Your Meal, Your Way</h1>

                    <p className="signup-subtitle">
                        Tell us a little about yourself, and we'll take it from there
                    </p>

                    <div className="signup-toggle">
                        <Link to="/login">Login</Link>
                        <Link to="/signup" className="active">Sign Up</Link>
                    </div>

                    <form className="signup-form">

                        <label htmlFor="name">Your Name</label>
                        <input type="text" id="name" />

                        <label htmlFor="email">Email Address</label>
                        <input type="email" id="email" />

                        <label htmlFor="password">Password</label>

                        <div className="signup-password">
                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label="Toggle password visibility"
                            >
                                <svg viewBox="0 0 24 24" width="23" height="23"
                                    fill="none" stroke="currentColor"
                                    strokeWidth="2">
                                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/>
                                    <circle cx="12" cy="12" r="3"/>
                                </svg>
                            </button>
                        </div>

                        <div className="signup-button-container">

                            <Link to="/" className="back-home">
                                ← Back to Home
                            </Link>

                            <button type="submit" className="signup-button">
                                Create Account
                            </button>

                        </div>

                    </form>
                </div>
            </div>
        </div>
    );
}

export default Signup;
