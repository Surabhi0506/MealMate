
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./PersonalInfo.css";

function PersonalInfo() {
    const navigate = useNavigate();

    // Load previously saved details when opening Edit
    const [formData, setFormData] = useState(() => {
        const savedData = sessionStorage.getItem("profilePersonalInfo");

        return savedData
            ? JSON.parse(savedData)
            : {
                fullName: "",
                age: "",
                gender: "Female",
                height: "",
                currentWeight: "",
                activityLevel: "Moderately Active"
            };
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prevData) => ({
            ...prevData,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        sessionStorage.setItem(
            "profilePersonalInfo",
            JSON.stringify(formData)
        );

        navigate("/profile/goals");
    };

    return (
        <div className="profile-page">

            {/* Navbar */}
            <header className="profile-navbar">

                <Link to="/" className="profile-logo">
                    MealMate
                </Link>

                <nav className="profile-nav-links">
                    <Link to="/">Home</Link>
                    <a href="/#about">About Us</a>
                    <a href="/#how-it-works">How It Works</a>
                </nav>

                <Link to="/" className="profile-home-button">
                    Back to Home
                </Link>

            </header>

            {/* Main Content */}
            <div className="profile-main">

                {/* Left Image */}
                <div className="profile-image-section">
                    <img
                        src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1000&auto=format&fit=crop"
                        alt="Fresh healthy salad bowl"
                    />
                </div>

                {/* Right Form Section */}
                <div className="profile-form-section">

                    <div className="profile-container">

                        {/* Progress Steps */}
                        <div className="profile-progress">

                            <div className="progress-step active">
                                <div className="progress-circle">1</div>
                                <span>Personal Info</span>
                            </div>

                            <div className="progress-step">
                                <div className="progress-circle">2</div>
                                <span>Goals</span>
                            </div>

                            <div className="progress-step">
                                <div className="progress-circle">3</div>
                                <span>Dietary</span>
                            </div>

                            <div className="progress-step">
                                <div className="progress-circle">4</div>
                                <span>Preferences</span>
                            </div>

                            <div className="progress-step">
                                <div className="progress-circle">5</div>
                                <span>Review</span>
                            </div>

                        </div>

                        {/* Heading */}
                        <div className="profile-heading">
                            <h1>Create Your Profile</h1>

                            <p>
                                Tell us about yourself so your nutritionist can create a
                                personalised meal plan for your weight-loss journey.
                            </p>
                        </div>

                        {/* Personal Information Form */}
                        <form onSubmit={handleSubmit}>

                            <div className="personal-info-grid">

                                {/* Full Name */}
                                <div className="profile-field">
                                    <label htmlFor="fullName">
                                        Full Name <span>*</span>
                                    </label>

                                    <input
                                        type="text"
                                        id="fullName"
                                        name="fullName"
                                        placeholder="Enter your full name"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                {/* Age */}
                                <div className="profile-field">
                                    <label htmlFor="age">
                                        Age <span>*</span>
                                    </label>

                                    <input
                                        type="number"
                                        id="age"
                                        name="age"
                                        placeholder="Enter your age"
                                        min="1"
                                        max="120"
                                        value={formData.age}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                {/* Gender */}
                                <div className="profile-field">
                                    <label>
                                        Gender <span>*</span>
                                    </label>

                                    <div className="gender-options">

                                        <label className={
                                            formData.gender === "Female"
                                                ? "gender-option selected"
                                                : "gender-option"
                                        }>
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="Female"
                                                checked={formData.gender === "Female"}
                                                onChange={handleChange}
                                            />
                                            <span>♀</span> Female
                                        </label>

                                        <label className={
                                            formData.gender === "Male"
                                                ? "gender-option selected"
                                                : "gender-option"
                                        }>
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="Male"
                                                checked={formData.gender === "Male"}
                                                onChange={handleChange}
                                            />
                                            <span>♂</span> Male
                                        </label>

                                        <label className={
                                            formData.gender === "Other"
                                                ? "gender-option selected"
                                                : "gender-option"
                                        }>
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="Other"
                                                checked={formData.gender === "Other"}
                                                onChange={handleChange}
                                            />
                                            <span>⚥</span> Other
                                        </label>

                                    </div>
                                </div>

                                {/* Height */}
                                <div className="profile-field">
                                    <label htmlFor="height">
                                        Height (cm) <span>*</span>
                                    </label>

                                    <input
                                        type="number"
                                        id="height"
                                        name="height"
                                        placeholder="Enter your height"
                                        min="1"
                                        value={formData.height}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                {/* Current Weight */}
                                <div className="profile-field">
                                    <label htmlFor="currentWeight">
                                        Current Weight (kg) <span>*</span>
                                    </label>

                                    <input
                                        type="number"
                                        id="currentWeight"
                                        name="currentWeight"
                                        placeholder="Enter your weight"
                                        min="1"
                                        step="0.1"
                                        value={formData.currentWeight}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                {/* Activity Level */}
                                <div className="profile-field">
                                    <label htmlFor="activityLevel">
                                        Activity Level <span>*</span>
                                    </label>

                                    <select
                                        id="activityLevel"
                                        name="activityLevel"
                                        value={formData.activityLevel}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="Sedentary">Sedentary</option>
                                        <option value="Lightly Active">Lightly Active</option>
                                        <option value="Moderately Active">Moderately Active</option>
                                        <option value="Very Active">Very Active</option>
                                        <option value="Extra Active">Extra Active</option>
                                    </select>
                                </div>

                            </div>

                            {/* Navigation Buttons */}
                            <div className="profile-navigation">

                                <button
                                    type="button"
                                    className="profile-back-button"
                                    disabled
                                >
                                    <span>←</span> Back
                                </button>

                                <button
                                    type="submit"
                                    className="profile-next-button"
                                >
                                    Next: Set Your Goals <span>→</span>
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default PersonalInfo;
