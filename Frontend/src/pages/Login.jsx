
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault();

        const savedUser = sessionStorage.getItem("mealMateUser");

        if (!savedUser) {
            alert("Account not found. Please create an account first.");
            return;
        }

        const userData = JSON.parse(savedUser);

        if (
            userData.email !== email ||
            userData.password !== password
        ) {
            alert("Invalid email or password.");
            return;
        }

        const profileCompleted = sessionStorage.getItem("profileCompleted");

        if (profileCompleted === "true") {
            navigate("/");
        } else {
            navigate("/profile/personal-info");
        }
    };

    return (
        <div className="login-page">
            <div className="login-image-section">
                <img
                    src="https://plus.unsplash.com/premium_photo-1672242676660-923c3bd446d7?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
                    alt="Healthy salad bowl"
                />
            </div>

            <div className="login-form-section">
                <div className="login-container">

                    <div className="login-logo">MealMate</div>

                    <h1>Your Goals, Your Meal, Your Way</h1>
                    <p className="login-subtitle">Welcome Back!</p>

                    <div className="login-toggle">
                        <Link to="/login" className="active">
                            Login
                        </Link>
                        <Link to="/signup">
                            Sign Up
                        </Link>
                    </div>

                    <form onSubmit={handleLogin}>
                        <label htmlFor="email">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <label htmlFor="password">Password</label>
                        <div className="login-password-wrapper">
                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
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
                            <Link to="/forgot-password">
                                Forgot Password
                            </Link>
                        </div>

                        <div className="login-button-container">

                            <Link to="/" className="back-home">
                                ← Back to Home
                            </Link>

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
