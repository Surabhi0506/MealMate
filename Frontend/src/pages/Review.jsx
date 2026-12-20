
import { useNavigate } from "react-router-dom";
import "./Review.css";

function getSavedData(key) {
    try {
        return JSON.parse(sessionStorage.getItem(key)) || {};
    } catch {
        return {};
    }
}

function display(value) {
    if (value === undefined || value === null || value === "") {
        return "Not provided";
    }

    if (Array.isArray(value)) {
        return value.length ? value.join(", ") : "Not provided";
    }

    return value;
}

function Review() {
    const navigate = useNavigate();

    const personal = getSavedData("profilePersonalInfo");
    const goals = getSavedData("profileGoals");
    const dietary = getSavedData("profileDietary");
    const preferences = getSavedData("profilePreferences");

    const profileSections = [
        {
            title: "Personal Information",
            icon: "♙",
            edit: "/profile/personal-info",
            details: [
                ["Name", personal.fullName],
                ["Age", personal.age],
                ["Gender", personal.gender],
                ["Height", personal.height ? `${personal.height} cm` : ""],
                ["Current Weight", personal.currentWeight ? `${personal.currentWeight} kg` : ""],
                ["Activity Level", personal.activityLevel]
            ]
        },
        {
            title: "Weight-Loss Goals",
            icon: "◎",
            edit: "/profile/goals",
            details: [
                ["Current Weight", goals.currentWeight ? `${goals.currentWeight} kg` : ""],
                ["Target Weight", goals.targetWeight ? `${goals.targetWeight} kg` : ""],
                ["Timeframe", goals.timeframe],
                ["Reason", goals.reason]
            ]
        },
        {
            title: "Dietary Preference",
            icon: "♧",
            edit: "/profile/dietary",
            details: [
                ["Dietary Type", dietary.dietaryType],
                ["Cuisines", dietary.cuisines],
                ["Meals per Day", dietary.mealsPerDay]
            ]
        },
        {
            title: "Food Preferences",
            icon: "♜",
            edit: "/profile/preferences",
            details: [
                ["Favourite Foods", preferences.favouriteFoods],
                ["Dislike", preferences.dislikedFoods],
                ["Allergies", preferences.foodAllergies],
                ["Avoid", preferences.avoidedIngredients]
            ]
        }
    ];

    const handleCreateProfile = () => {
        const completeProfile = {
            personalInfo: personal,
            goals,
            dietary,
            foodPreferences: preferences
        };

        sessionStorage.setItem(
            "mealMateProfile",
            JSON.stringify(completeProfile)
        );

        sessionStorage.setItem("profileCompleted", "true");

        alert("Your profile details have been saved successfully!");
        navigate("/");
    };

    return (
        <div className="review-page">

            {/* Navbar */}
            <nav className="review-navbar">
                <div className="review-logo">MealMate</div>

                <div className="review-nav-links">
                    <a href="/">Home</a>
                    <a href="#about">About Us</a>
                    <a href="#how-it-works">How It Works</a>
                </div>

                <button
                    className="review-home-button"
                    onClick={() => navigate("/")}
                >
                    Back to Home
                </button>
            </nav>

            <div className="review-main">

                {/* Left Image */}
                <div className="review-image-section">
                    <img
                        src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=85"
                        alt="Healthy fresh food"
                    />
                </div>

                {/* Right Content */}
                <div className="review-content-section">

                    <div className="review-container">

                        {/* Progress Tracker */}
                        <div className="review-progress">

                            <div className="review-progress-line"></div>

                            {[
                                "Personal Info",
                                "Goals",
                                "Dietary",
                                "Preferences",
                                "Review"
                            ].map((step, index) => (
                                <div
                                    className={`review-step ${index === 4 ? "active" : "completed"}`}
                                    key={step}
                                >
                                    <div className="review-step-circle">
                                        {index === 4 ? "5" : "✓"}
                                    </div>
                                    <span>{step}</span>
                                </div>
                            ))}

                        </div>

                        {/* Heading */}
                        <div className="review-heading">
                            <h1>Review Your Details</h1>
                            <p>
                                Please confirm your information before creating your profile.
                            </p>
                        </div>

                        {/* Summary Cards */}
                        <div className="review-cards-grid">

                            {profileSections.map((section) => (
                                <div
                                    className={`review-card ${section.title === "Food Preferences" ? "food-review-card" : ""}`}
                                    key={section.title}
                                >

                                    <div className="review-card-heading">
                                        <div className="review-card-title">
                                            <span className="review-card-icon">
                                                {section.icon}
                                            </span>
                                            <h2>{section.title}</h2>
                                        </div>

                                        <button
                                            className="review-edit-button"
                                            onClick={() => navigate(section.edit)}
                                            aria-label={`Edit ${section.title}`}
                                            title={`Edit ${section.title}`}
                                        >
                                            ✎
                                        </button>
                                    </div>

                                    <div className="review-details">
                                        {section.details.map(([label, value]) => (
                                            <p key={label}>
                                                <strong>{label}:</strong>{" "}
                                                {display(value)}
                                            </p>
                                        ))}
                                    </div>

                                </div>
                            ))}

                        </div>

                        {/* Bottom Buttons */}
                        <div className="review-navigation">

                            <button
                                className="review-back-button"
                                onClick={() => navigate("/profile/preferences")}
                            >
                                <span>←</span> Back
                            </button>

                            <button
                                className="review-create-button"
                                onClick={handleCreateProfile}
                            >
                                <span>✓</span> Create My Profile
                            </button>

                        </div>

                    </div>

                    {/* Green Decoration */}
                    <div className="review-decoration"></div>

                </div>
            </div>
        </div>
    );
}

export default Review;
