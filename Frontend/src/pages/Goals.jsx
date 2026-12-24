
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Goals.css";

function Goals() {
    const navigate = useNavigate();

    const personalInfo = JSON.parse(
        sessionStorage.getItem("profilePersonalInfo") || "{}"
    );

    const [formData, setFormData] = useState({
        currentWeight: personalInfo.currentWeight || "",
        targetWeight: "",
        timeframe: "3 Months",
        reason: "Improve my overall health"
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleReasonChange = (reason) => {
        setFormData({
            ...formData,
            reason: reason
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        sessionStorage.setItem(
            "profileGoals",
            JSON.stringify(formData)
        );

        navigate("/profile/dietary");
    };

    const reasons = [
        {
            title: "Improve my overall health",
            icon: "♡"
        },
        {
            title: "Feel more confident",
            icon: "☆"
        },
        {
            title: "Increase energy levels",
            icon: "ϟ"
        },
        {
            title: "Other",
            icon: "•••"
        }
    ];

    return (
        <div className="goals-page">

            {/* Navbar */}
            <header className="goals-navbar">

                <Link to="/" className="goals-logo">
                    MealMate
                </Link>

                <nav className="goals-nav-links">
                    <Link to="/">Home</Link>
                    <a href="/#about">About Us</a>
                    <a href="/#how-it-works">How It Works</a>
                </nav>

                <Link to="/" className="goals-home-button">
                    Back to Home
                </Link>

            </header>

            {/* Main Content */}
            <div className="goals-main">

                {/* Left Image */}
                <div className="goals-image-section">
                    <img
                        src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1000&auto=format&fit=crop"
                        alt="Fresh healthy salad bowl"
                    />
                </div>

                {/* Right Form Section */}
                <div className="goals-form-section">

                    <div className="goals-container">

                        {/* Progress Steps */}
                        <div className="goals-progress">

                            <div className="goals-progress-step completed">
                                <div className="goals-progress-circle">✓</div>
                                <span>Personal Info</span>
                            </div>

                            <div className="goals-progress-step active">
                                <div className="goals-progress-circle">2</div>
                                <span>Goals</span>
                            </div>

                            <div className="goals-progress-step">
                                <div className="goals-progress-circle">3</div>
                                <span>Dietary</span>
                            </div>

                            <div className="goals-progress-step">
                                <div className="goals-progress-circle">4</div>
                                <span>Preferences</span>
                            </div>

                            <div className="goals-progress-step">
                                <div className="goals-progress-circle">5</div>
                                <span>Review</span>
                            </div>

                        </div>

                        {/* Heading */}
                        <div className="goals-heading">
                            <h1>Your Weight-Loss Goals</h1>

                            <p>
                                Let's understand your weight-loss target and what
                                motivates you.
                            </p>
                        </div>

                        {/* Goals Form */}
                        <form onSubmit={handleSubmit}>

                            <div className="goals-input-grid">

                                {/* Current Weight */}
                                <div className="goals-field">
                                    <label htmlFor="currentWeight">
                                        Current Weight (kg) <span>*</span>
                                    </label>

                                    <input
                                        type="number"
                                        id="currentWeight"
                                        name="currentWeight"
                                        value={formData.currentWeight}
                                        onChange={handleChange}
                                        min="1"
                                        step="0.1"
                                        required
                                    />
                                </div>

                                {/* Target Weight */}
                                <div className="goals-field">
                                    <label htmlFor="targetWeight">
                                        Target Weight (kg) <span>*</span>
                                    </label>

                                    <input
                                        type="number"
                                        id="targetWeight"
                                        name="targetWeight"
                                        placeholder="Enter target weight"
                                        value={formData.targetWeight}
                                        onChange={handleChange}
                                        min="1"
                                        step="0.1"
                                        required
                                    />
                                </div>

                            </div>

                            {/* Preferred Timeframe */}
                            <div className="goals-field timeframe-field">

                                <label htmlFor="timeframe">
                                    Preferred Timeframe
                                </label>

                                <select
                                    id="timeframe"
                                    name="timeframe"
                                    value={formData.timeframe}
                                    onChange={handleChange}
                                >
                                    <option value="1 Month">1 Month</option>
                                    <option value="2 Months">2 Months</option>
                                    <option value="3 Months">3 Months</option>
                                    <option value="6 Months">6 Months</option>
                                    <option value="1 Year">1 Year</option>
                                </select>

                            </div>

                            {/* Reason for Weight Loss */}
                            <div className="goals-reason-section">

                                <label className="goals-reason-label">
                                    Reason for Weight Loss <span>*</span>
                                </label>

                                <div className="goals-reason-grid">

                                    {reasons.map((item) => (
                                        <button
                                            key={item.title}
                                            type="button"
                                            className={
                                                formData.reason === item.title
                                                    ? "reason-card selected"
                                                    : "reason-card"
                                            }
                                            onClick={() =>
                                                handleReasonChange(item.title)
                                            }
                                        >
                                            <span className="reason-icon">
                                                {item.icon}
                                            </span>

                                            <span className="reason-title">
                                                {item.title}
                                            </span>
                                        </button>
                                    ))}

                                </div>

                            </div>

                            {/* Navigation Buttons */}
                            <div className="goals-navigation">

                                <button
                                    type="button"
                                    className="goals-back-button"
                                    onClick={() =>
                                        navigate("/profile/personal-info")
                                    }
                                >
                                    <span>←</span> Back
                                </button>

                                <button
                                    type="submit"
                                    className="goals-next-button"
                                >
                                    Next: Dietary Preferences
                                    <span>→</span>
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Goals;
