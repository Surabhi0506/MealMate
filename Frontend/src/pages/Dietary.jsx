
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Dietary.css";

function Dietary() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        dietaryType: "Vegetarian",
        cuisines: ["Indian", "Italian", "Mediterranean"],
        mealsPerDay: "3 Meals"
    });

    const cuisines = [
        "Indian",
        "Continental",
        "Italian",
        "Chinese",
        "Mediterranean",
        "Mexican",
        "Thai",
        "Other"
    ];

    const handleCuisineChange = (cuisine) => {
        setFormData((prev) => {
            const selected = prev.cuisines.includes(cuisine);

            if (selected) {
                return {
                    ...prev,
                    cuisines: prev.cuisines.filter(
                        (item) => item !== cuisine
                    )
                };
            }

            if (prev.cuisines.length >= 3) {
                alert("You can select a maximum of 3 cuisines.");
                return prev;
            }

            return {
                ...prev,
                cuisines: [...prev.cuisines, cuisine]
            };
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (formData.cuisines.length === 0) {
            alert("Please select at least one preferred cuisine.");
            return;
        }

        sessionStorage.setItem(
            "profileDietary",
            JSON.stringify(formData)
        );

        navigate("/profile/preferences");
    };

    const mealOptions = [
        { value: "2 Meals", label: "2 Meals (Breakfast and Dinner)" },
        { value: "3 Meals", label: "3 Meals (Breakfast, Lunch, Dinner)" },
        { value: "4 Meals", label: "4 Meals (Breakfast, Lunch, Dinner, Snacks)" },
        { value: "5 Meals", label: "5 Meals" },
        { value: "6 Meals", label: "6 Meals" }
    ];

    return (
        <div className="dietary-page">

            {/* Navbar */}
            <header className="dietary-navbar">

                <Link to="/" className="dietary-logo">
                    MealMate
                </Link>

                <nav className="dietary-nav-links">
                    <Link to="/">Home</Link>
                    <a href="/#about">About Us</a>
                    <a href="/#how-it-works">How It Works</a>
                </nav>

                <Link to="/" className="dietary-home-button">
                    Back to Home
                </Link>

            </header>

            {/* Main Layout */}
            <main className="dietary-main">

                {/* Left Food Image */}
                <div className="dietary-image-section">
                    <img
                        src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1000&auto=format&fit=crop"
                        alt="Fresh healthy salad"
                    />
                </div>

                {/* Right Content */}
                <section className="dietary-form-section">

                    <div className="dietary-container">

                        {/* Progress Tracker */}
                        <div className="dietary-progress">

                            <div className="dietary-progress-line"></div>

                            <div className="dietary-progress-step completed">
                                <div className="dietary-progress-circle">✓</div>
                                <span>Personal Info</span>
                            </div>

                            <div className="dietary-progress-step completed">
                                <div className="dietary-progress-circle">✓</div>
                                <span>Goals</span>
                            </div>

                            <div className="dietary-progress-step active">
                                <div className="dietary-progress-circle">3</div>
                                <span>Dietary</span>
                            </div>

                            <div className="dietary-progress-step">
                                <div className="dietary-progress-circle">4</div>
                                <span>Preferences</span>
                            </div>

                            <div className="dietary-progress-step">
                                <div className="dietary-progress-circle">5</div>
                                <span>Review</span>
                            </div>

                        </div>

                        {/* Heading */}
                        <div className="dietary-heading">
                            <h1>Dietary Preferences</h1>
                            <p>
                                Tell us about your dietary choices and meal habits.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit}>

                            {/* Dietary Type */}
                            <div className="dietary-section">

                                <label className="dietary-section-label">
                                    Dietary Type <span>*</span>
                                </label>

                                <div className="dietary-type-options">

                                    <label className={`dietary-type-card ${formData.dietaryType === "Vegetarian" ? "selected" : ""}`}>
                                        <input
                                            type="radio"
                                            name="dietaryType"
                                            value="Vegetarian"
                                            checked={formData.dietaryType === "Vegetarian"}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                dietaryType: e.target.value
                                            })}
                                        />
                                        <svg viewBox="0 0 40 40" className="type-icon vegetarian-icon">
                                            <path d="M20 32V18M20 24C9 24 7 15 7 10C16 10 20 16 20 24ZM20 20C20 11 27 7 34 7C34 17 29 23 20 24" />
                                        </svg>
                                        <span>Vegetarian</span>
                                    </label>

                                    <label className={`dietary-type-card ${formData.dietaryType === "Vegan" ? "selected" : ""}`}>
                                        <input
                                            type="radio"
                                            name="dietaryType"
                                            value="Vegan"
                                            checked={formData.dietaryType === "Vegan"}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                dietaryType: e.target.value
                                            })}
                                        />
                                        <svg viewBox="0 0 40 40" className="type-icon vegan-icon">
                                            <path d="M20 33V19M20 25C10 25 7 17 7 10C15 10 20 16 20 25ZM20 20C20 12 26 8 33 8C33 17 28 22 20 24" />
                                        </svg>
                                        <span>Vegan</span>
                                    </label>

                                    <label className={`dietary-type-card ${formData.dietaryType === "Eggetarian" ? "selected" : ""}`}>
                                        <input
                                            type="radio"
                                            name="dietaryType"
                                            value="Eggetarian"
                                            checked={formData.dietaryType === "Eggetarian"}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                dietaryType: e.target.value
                                            })}
                                        />
                                        <svg viewBox="0 0 40 40" className="type-icon egg-icon">
                                            <path d="M20 5C12 5 8 18 8 25C8 32 13 35 20 35C27 35 32 32 32 25C32 18 28 5 20 5Z" />
                                            <path d="M20 15C16 15 14 21 14 25C14 29 17 31 20 31C23 31 26 29 26 25C26 21 24 15 20 15Z" />
                                        </svg>
                                        <span>Eggetarian</span>
                                    </label>

                                    <label className={`dietary-type-card ${formData.dietaryType === "Non-Vegetarian" ? "selected" : ""}`}>
                                        <input
                                            type="radio"
                                            name="dietaryType"
                                            value="Non-Vegetarian"
                                            checked={formData.dietaryType === "Non-Vegetarian"}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                dietaryType: e.target.value
                                            })}
                                        />
                                        <svg viewBox="0 0 40 40" className="type-icon nonveg-icon">
                                            <path d="M9 27L27 9M7 25L5 28C4 30 6 33 9 33L12 31M27 9L30 7C32 6 35 8 33 11L31 14M12 22L18 28M22 12L28 18" />
                                        </svg>
                                        <span>Non-<br />Vegetarian</span>
                                    </label>

                                </div>

                            </div>

                            {/* Preferred Cuisines */}
                            <div className="dietary-section cuisine-section">

                                <label className="dietary-section-label">
                                    Preferred Cuisines (Select up to 3) <span>*</span>
                                </label>

                                <div className="cuisine-options">

                                    {cuisines.map((cuisine) => (
                                        <button
                                            key={cuisine}
                                            type="button"
                                            className={`cuisine-chip ${formData.cuisines.includes(cuisine) ? "selected" : ""}`}
                                            onClick={() => handleCuisineChange(cuisine)}
                                            aria-pressed={formData.cuisines.includes(cuisine)}
                                        >
                                            <span className="cuisine-checkbox">
                                                {formData.cuisines.includes(cuisine) && "✓"}
                                            </span>
                                            <span>{cuisine}</span>
                                        </button>
                                    ))}

                                </div>

                            </div>

                            {/* Meals Per Day */}
                            <div className="dietary-section meals-section">

                                <label
                                    className="dietary-section-label"
                                    htmlFor="mealsPerDay"
                                >
                                    Number of Meals per Day <span>*</span>
                                </label>

                                <div className="meal-select-wrapper">

                                    <svg viewBox="0 0 32 32" className="meal-icon">
                                        <path d="M7 3V13M11 3V13M15 3V13M11 13V29M7 3V9C7 12 9 13 11 13M15 3V9C15 12 13 13 11 13M24 3V29M24 3C19 8 19 15 24 17" />
                                    </svg>

                                    <select
                                        id="mealsPerDay"
                                        value={formData.mealsPerDay}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            mealsPerDay: e.target.value
                                        })}
                                    >
                                        {mealOptions.map((meal) => (
                                            <option key={meal.value} value={meal.value}>
                                                {meal.label}
                                            </option>
                                        ))}
                                    </select>

                                </div>

                            </div>

                            {/* Bottom Navigation */}
                            <div className="dietary-navigation">

                                <button
                                    type="button"
                                    className="dietary-back-button"
                                    onClick={() => navigate("/profile/goals")}
                                >
                                    <span>←</span>
                                    Back
                                </button>

                                <button
                                    type="submit"
                                    className="dietary-next-button"
                                >
                                    Next: Food Preferences
                                    <span>→</span>
                                </button>

                            </div>

                        </form>

                    </div>

                </section>

            </main>

            {/* Bottom Right Decoration */}
            <div className="dietary-decoration">
                <div className="dietary-decoration-light"></div>
                <div className="dietary-decoration-dark"></div>
            </div>

        </div>
    );
}

export default Dietary;
