
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Login.css";

function Login() {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="login-page">
            <div className="login-image-section">
                <img
                    src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
                    alt="Healthy salad bowl"
                />
            </div>

            <div className="login-form-section">
                <div className="login-container">

                    <div className="login-logo">MealMate</div>

                    <h1>Your Goals, Your Meal, Your Way</h1>
                    <p className="login-subtitle">Welcome Back!</p>

                    <div className="login-toggle">
                        <span>Login</span>
                        <Link to="/signup">Sign Up</Link>
                    </div>

                    <form onSubmit={(e) => e.preventDefault()}>
                        <label>Email Address</label>
                        <input
                            type="email"
                            placeholder=""
                        />

                        <label>Password</label>
                        <div className="login-password-wrapper">
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder=""
                            />
                            <button
                                type="button"
                                className="login-eye-button"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? "🙈" : "👁"}
                            </button>
                        </div>

                        <div className="forgot-password">
                            <Link to="/forgot-password">Forgot Password</Link>
                        </div>

                        <div className="login-button-container">
                            <button type="submit" className="login-button">
                                Log In
                            </button>
                        </div>
                    </form>

                </div>
            </div>
        </div>
    );
}

export default Login;
