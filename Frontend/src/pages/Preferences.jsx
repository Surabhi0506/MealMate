
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Preferences.css";

function Preferences() {
    const navigate = useNavigate();

    const savedPreferences = JSON.parse(
        sessionStorage.getItem("profilePreferences") || "{}"
    );

    const [favouriteFoods, setFavouriteFoods] = useState(
        savedPreferences.favouriteFoods || ["Poha", "Paneer", "Salads", "Fruits"]
    );

    const [dislikedFoods, setDislikedFoods] = useState(
        savedPreferences.dislikedFoods || ["Mushrooms", "Brussels Sprouts"]
    );

    const [foodAllergies, setFoodAllergies] = useState(
        savedPreferences.foodAllergies || ["Nuts", "Seafood"]
    );

    const [avoidedIngredients, setAvoidedIngredients] = useState(
        savedPreferences.avoidedIngredients || ["Refined Sugar"]
    );

    const [inputs, setInputs] = useState({
        favouriteFoods: "",
        dislikedFoods: "",
        foodAllergies: "",
        avoidedIngredients: ""
    });

    const addItem = (field, setter) => {
        const value = inputs[field].trim();

        if (!value) return;

        const currentList = {
            favouriteFoods,
            dislikedFoods,
            foodAllergies,
            avoidedIngredients
        }[field];

        const newItems = value
            .split(",")
            .map((item) => item.trim())
            .filter((item) => item && !currentList.includes(item));

        setter([...currentList, ...newItems]);

        setInputs((prev) => ({
            ...prev,
            [field]: ""
        }));
    };

    const removeItem = (field, setter, item) => {
        const currentList = {
            favouriteFoods,
            dislikedFoods,
            foodAllergies,
            avoidedIngredients
        }[field];

        setter(currentList.filter((food) => food !== item));
    };

    const handleKeyDown = (event, field, setter) => {
        if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            addItem(field, setter);
        }
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const preferencesData = {
            favouriteFoods,
            dislikedFoods,
            foodAllergies,
            avoidedIngredients
        };

        sessionStorage.setItem(
            "profilePreferences",
            JSON.stringify(preferencesData)
        );

        navigate("/profile/review");
    };

    const preferenceFields = [
        {
            title: "Favourite Foods",
            field: "favouriteFoods",
            items: favouriteFoods,
            setter: setFavouriteFoods,
            placeholder: "e.g., Poha, Paneer, Salads",
            required: true
        },
        {
            title: "Foods You Dislike",
            field: "dislikedFoods",
            items: dislikedFoods,
            setter: setDislikedFoods,
            placeholder: "e.g., Mushrooms, Brussels Sprouts",
            required: true
        },
        {
            title: "Food Allergies",
            field: "foodAllergies",
            items: foodAllergies,
            setter: setFoodAllergies,
            placeholder: "e.g., Nuts, Dairy, Gluten",
            required: false
        },
        {
            title: "Ingredients You Avoid",
            field: "avoidedIngredients",
            items: avoidedIngredients,
            setter: setAvoidedIngredients,
            placeholder: "e.g., Refined Sugar, Maida",
            required: false
        }
    ];

    return (
        <div className="preferences-page">

            {/* Navbar */}
            <nav className="preferences-navbar">
                <div className="preferences-logo">MealMate</div>

                <div className="preferences-nav-links">
                    <a href="/">Home</a>
                    <a href="#about">About Us</a>
                    <a href="#how-it-works">How It Works</a>
                </div>

                <button
                    className="preferences-home-button"
                    onClick={() => navigate("/")}
                >
                    Back to Home
                </button>
            </nav>

            <div className="preferences-main">

                {/* Left Image */}
                <div className="preferences-image-section">
                    <img
                        src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=85"
                        alt="Fresh healthy salad"
                    />
                </div>

                {/* Right Form */}
                <div className="preferences-form-section">

                    <div className="preferences-container">

                        {/* Progress Tracker */}
                        <div className="preferences-progress">

                            <div className="preferences-progress-line"></div>

                            <div className="preferences-step completed">
                                <div className="step-circle">✓</div>
                                <span>Personal Info</span>
                            </div>

                            <div className="preferences-step completed">
                                <div className="step-circle">✓</div>
                                <span>Goals</span>
                            </div>

                            <div className="preferences-step completed">
                                <div className="step-circle">✓</div>
                                <span>Dietary</span>
                            </div>

                            <div className="preferences-step active">
                                <div className="step-circle">4</div>
                                <span>Preferences</span>
                            </div>

                            <div className="preferences-step">
                                <div className="step-circle">5</div>
                                <span>Review</span>
                            </div>

                        </div>

                        {/* Heading */}
                        <div className="preferences-heading">
                            <h1>Food Preferences</h1>
                            <p>
                                Help us personalise your meal plan by telling us what you like,
                                <br className="preferences-desktop-break" />
                                avoid or are allergic to.
                            </p>
                        </div>

                        {/* Preference Fields */}
                        <form onSubmit={handleSubmit}>
                            <div className="preferences-grid">

                                {preferenceFields.map((field) => (
                                    <div className="preference-field" key={field.field}>

                                        <label>
                                            {field.title}
                                            {field.required && <span className="required-star"> *</span>}
                                        </label>

                                        <div className="preference-input-box">

                                            <div className="preference-chips">
                                                {field.items.map((item) => (
                                                    <span className="preference-chip" key={item}>
                                                        {item}
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                removeItem(
                                                                    field.field,
                                                                    field.setter,
                                                                    item
                                                                )
                                                            }
                                                            aria-label={`Remove ${item}`}
                                                        >
                                                            ×
                                                        </button>
                                                    </span>
                                                ))}

                                                <input
                                                    type="text"
                                                    value={inputs[field.field]}
                                                    onChange={(e) =>
                                                        setInputs((prev) => ({
                                                            ...prev,
                                                            [field.field]: e.target.value
                                                        }))
                                                    }
                                                    onKeyDown={(e) =>
                                                        handleKeyDown(
                                                            e,
                                                            field.field,
                                                            field.setter
                                                        )
                                                    }
                                                    placeholder=""
                                                />
                                            </div>

                                            <div className="preference-input-bottom">
                                                <input
                                                    type="text"
                                                    value={inputs[field.field]}
                                                    onChange={(e) =>
                                                        setInputs((prev) => ({
                                                            ...prev,
                                                            [field.field]: e.target.value
                                                        }))
                                                    }
                                                    onKeyDown={(e) =>
                                                        handleKeyDown(
                                                            e,
                                                            field.field,
                                                            field.setter
                                                        )
                                                    }
                                                    placeholder={field.placeholder}
                                                />
                                            </div>

                                        </div>
                                    </div>
                                ))}

                            </div>

                            {/* Navigation Buttons */}
                            <div className="preferences-navigation">

                                <button
                                    type="button"
                                    className="preferences-back-button"
                                    onClick={() => navigate("/profile/dietary")}
                                >
                                    <span>←</span> Back
                                </button>

                                <button
                                    type="submit"
                                    className="preferences-next-button"
                                >
                                    Next: Meal Preferences <span>→</span>
                                </button>

                            </div>
                        </form>

                    </div>

                    {/* Bottom Decoration */}
                    <div className="preferences-decoration"></div>

                </div>
            </div>
        </div>
    );
}

export default Preferences;
