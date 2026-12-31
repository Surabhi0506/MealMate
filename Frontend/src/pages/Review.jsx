
import { useState } from "react";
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
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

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

    const handleCreateProfile = async () => {
        setError("");

        const token = sessionStorage.getItem("token");

        if (!token) {
            setError("Your session has expired. Please log in again.");
            return;
        }

        const profileData = {
            age: Number(personal.age),
            gender: personal.gender,
            height: Number(personal.height),
            weight: Number(personal.currentWeight),
            activity_level: personal.activityLevel,

            goal: "Weight Loss",
            target_weight: Number(goals.targetWeight),
            goal_timeframe: goals.timeframe,
            goal_reason: goals.reason,

            diet_type: dietary.dietaryType,
            preferred_cuisines: dietary.cuisines,
            meals_per_day: dietary.mealsPerDay,

            likes: preferences.favouriteFoods,
            dislikes: preferences.dislikedFoods,
            allergies: preferences.foodAllergies,
            avoided_ingredients: preferences.avoidedIngredients
        };

        try {
            setLoading(true);

            const response = await fetch("http://localhost:5000/api/profile/", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(profileData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save profile.");
            }

            sessionStorage.setItem("profileCompleted", "true");
            // Cache only non-sensitive fields (backend PUT /api/profile uses RETURNING *)
            const returned = data.profile || {};
            sessionStorage.setItem(
                "mealMateProfile",
                JSON.stringify({
                    target_weight: returned.target_weight ?? profileData.target_weight,
                    goal_timeframe: returned.goal_timeframe ?? profileData.goal_timeframe,
                    goal_reason: returned.goal_reason ?? profileData.goal_reason,
                    meals_per_day: returned.meals_per_day ?? profileData.meals_per_day,
                    avoided_ingredients: returned.avoided_ingredients ?? ""
                })
            );

            const savedUser = JSON.parse(
                sessionStorage.getItem("mealMateUser") || "{}"
            );

            sessionStorage.setItem(
                "mealMateUser",
                JSON.stringify({
                    ...savedUser,
                    profile_completed: true
                })
            );

            sessionStorage.removeItem("profilePersonalInfo");
            sessionStorage.removeItem("profileGoals");
            sessionStorage.removeItem("profileDietary");
            sessionStorage.removeItem("profilePreferences");

            navigate("/customer/dashboard");

        } catch (error) {
            console.error("Profile saving error:", error);
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="review-page">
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
                <div className="review-image-section">
                    <img
                        src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=85"
                        alt="Healthy fresh food"
                    />
                </div>

                <div className="review-content-section">
                    <div className="review-container">

                        <div className="review-progress">
                            <div className="review-progress-line"></div>

                            {["Personal Info", "Goals", "Dietary", "Preferences", "Review"].map((step, index) => (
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

                        <div className="review-heading">
                            <h1>Review Your Details</h1>
                            <p>
                                Please confirm your information before creating your profile.
                            </p>
                        </div>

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

                        {error && (
                            <p style={{ color: "red", marginTop: "15px" }}>
                                {error}
                            </p>
                        )}

                        <div className="review-navigation">
                            <button
                                className="review-back-button"
                                onClick={() => navigate("/profile/preferences")}
                                disabled={loading}
                            >
                                <span>←</span> Back
                            </button>

                            <button
                                className="review-create-button"
                                onClick={handleCreateProfile}
                                disabled={loading}
                            >
                                <span>✓</span>
                                {loading ? "Saving..." : "Create My Profile"}
                            </button>
                        </div>

                    </div>

                    <div className="review-decoration"></div>
                </div>
            </div>
        </div>
    );
}

export default Review;
