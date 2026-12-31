import { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBanner from "../components/StatusBanner";
import { apiRequest, splitCsv } from "../utils/api";
import { getInitials, updateStoredUser } from "../utils/auth";
import "./MyProfile.css";

function safeJsonParse(key) {
    try {
        return JSON.parse(sessionStorage.getItem(key) || "{}");
    } catch {
        return {};
    }
}

function MyProfile() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [meta, setMeta] = useState({
        user_id: null,
        name: "",
        email: "",
        profile_completed: false
    });
    const [copiedId, setCopiedId] = useState(false);

    const [form, setForm] = useState({
        age: "",
        gender: "Female",
        height: "",
        weight: "",
        activity_level: "Moderately Active",
        goal: "Weight Loss",
        target_weight: "",
        goal_timeframe: "3 Months",
        goal_reason: "Improve my overall health",
        diet_type: "Vegetarian",
        meals_per_day: "3 Meals",
        preferred_cuisines: "",
        allergies: "",
        likes: "",
        dislikes: "",
        avoided_ingredients: ""
    });

    const applyProfileData = (p) => {
        const cached = safeJsonParse("mealMateProfile");
        const goalsDraft = safeJsonParse("profileGoals");
        const dietaryDraft = safeJsonParse("profileDietary");
        const prefDraft = safeJsonParse("profilePreferences");

        setMeta({
            user_id: p.user_id ?? null,
            name: p.name || "",
            email: p.email || "",
            profile_completed: Boolean(p.profile_completed)
        });

        setForm({
            age: p.age ?? "",
            gender: p.gender || "Female",
            height: p.height ?? "",
            weight: p.weight ?? "",
            activity_level: p.activity_level || "Moderately Active",
            goal: p.goal || "Weight Loss",
            target_weight: p.target_weight ?? cached.target_weight ?? goalsDraft.targetWeight ?? "",
            goal_timeframe: p.goal_timeframe || cached.goal_timeframe || goalsDraft.timeframe || "3 Months",
            goal_reason: p.goal_reason || cached.goal_reason || goalsDraft.reason || "Improve my overall health",
            diet_type: p.diet_type || "Vegetarian",
            meals_per_day: p.meals_per_day || cached.meals_per_day || dietaryDraft.mealsPerDay || "3 Meals",
            preferred_cuisines: splitCsv(p.preferred_cuisines).join(", "),
            allergies: splitCsv(p.allergies).join(", "),
            likes: splitCsv(p.likes).join(", "),
            dislikes: splitCsv(p.dislikes).join(", "),
            avoided_ingredients:
                p.avoided_ingredients ||
                cached.avoided_ingredients ||
                splitCsv(prefDraft.avoidedIngredients).join(", ")
        });
    };

    const loadProfile = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await apiRequest("/api/profile/");
            applyProfileData(data.profile || {});
        } catch (err) {
            if (err.name !== "AbortError") {
                setError(err.message || "Unable to fetch your profile.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const controller = new AbortController();

        async function fetchInitialProfile() {
            try {
                const data = await apiRequest("/api/profile/", {
                    signal: controller.signal
                });
                applyProfileData(data.profile || {});
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message || "Unable to fetch your profile.");
                }
            } finally {
                setLoading(false);
            }
        }

        fetchInitialProfile();
        return () => controller.abort();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (
            !form.age ||
            !form.gender ||
            !form.height ||
            !form.weight ||
            !form.activity_level ||
            !form.goal ||
            !form.diet_type ||
            !form.target_weight ||
            !form.goal_reason ||
            !form.meals_per_day
        ) {
            setError("Please fill in all required fields marked with * (including target weight).");
            return;
        }

        if (
            Number(form.age) <= 0 ||
            Number(form.height) <= 0 ||
            Number(form.weight) <= 0 ||
            Number(form.target_weight) <= 0
        ) {
            setError("Age, height, current weight, and target weight must be positive numbers.");
            return;
        }

        try {
            setSaving(true);
            const payload = {
                age: Number(form.age),
                gender: form.gender,
                height: Number(form.height),
                weight: Number(form.weight),
                activity_level: form.activity_level,
                goal: form.goal,
                target_weight: Number(form.target_weight),
                goal_timeframe: form.goal_timeframe,
                goal_reason: form.goal_reason,
                diet_type: form.diet_type,
                meals_per_day: form.meals_per_day,
                preferred_cuisines: splitCsv(form.preferred_cuisines),
                allergies: splitCsv(form.allergies),
                likes: splitCsv(form.likes),
                dislikes: splitCsv(form.dislikes),
                avoided_ingredients: splitCsv(form.avoided_ingredients)
            };

            const data = await apiRequest("/api/profile/", {
                method: "PUT",
                body: payload
            });

            // Only cache safe non-sensitive fields from the returned profile
            const returned = data.profile || {};
            sessionStorage.setItem(
                "mealMateProfile",
                JSON.stringify({
                    target_weight: returned.target_weight ?? payload.target_weight,
                    goal_timeframe: returned.goal_timeframe ?? payload.goal_timeframe,
                    goal_reason: returned.goal_reason ?? payload.goal_reason,
                    meals_per_day: returned.meals_per_day ?? payload.meals_per_day,
                    avoided_ingredients:
                        returned.avoided_ingredients ?? payload.avoided_ingredients.join(", ")
                })
            );
            sessionStorage.setItem("profileCompleted", "true");
            updateStoredUser({ profile_completed: true });

            setMeta((prev) => ({ ...prev, profile_completed: true }));
            setSuccess("Your profile has been updated successfully!");
            setEditing(false);
        } catch (err) {
            setError(err.message || "Unable to save profile changes.");
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        setEditing(false);
        setError("");
        loadProfile();
    };

    return (
        <AppLayout title="My Profile">
            <div className="mm-page-header">
                <div>
                    <h1 className="mm-page-title">My Profile</h1>
                    <p className="mm-page-subtitle">
                        Review and update your personal details, weight-loss goals, and dietary preferences.
                    </p>
                </div>
                {!editing && !loading && (
                    <button
                        type="button"
                        className="mm-btn mm-btn-primary"
                        onClick={() => {
                            setSuccess("");
                            setEditing(true);
                        }}
                    >
                        Edit Profile
                    </button>
                )}
            </div>

            {loading ? (
                <LoadingSpinner message="Loading your profile..." />
            ) : (
                <>
                    {error && (
                        <StatusBanner
                            type="error"
                            message={error}
                            onClose={() => setError("")}
                        />
                    )}
                    {success && (
                        <StatusBanner
                            type="success"
                            message={success}
                            onClose={() => setSuccess("")}
                        />
                    )}

                    {/* Identity Header Card */}
                    <section className="mm-card mp-header-card">
                        <div className="mp-user-row">
                            <span className="mp-avatar">{getInitials(meta.name)}</span>
                            <div>
                                <h2>{meta.name || "Customer"}</h2>
                                <p>{meta.email}</p>
                            </div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                            {meta.user_id && (
                                <button
                                    type="button"
                                    className="mm-btn mm-btn-secondary mm-btn-sm"
                                    onClick={() => {
                                        navigator.clipboard?.writeText(String(meta.user_id));
                                        setCopiedId(true);
                                        setTimeout(() => setCopiedId(false), 1800);
                                    }}
                                    title="Share this ID and your exact name with your nutritionist"
                                >
                                    {copiedId
                                        ? "Copied ID!"
                                        : `Customer ID: #${meta.user_id}`}
                                </button>
                            )}
                            <span
                                className={`mm-badge ${
                                    meta.profile_completed ? "mm-badge-mint" : "mm-badge-amber"
                                }`}
                            >
                                {meta.profile_completed ? "Profile Complete" : "Incomplete"}
                            </span>
                        </div>
                    </section>

                    <form onSubmit={handleSave}>
                        {/* Personal Information */}
                        <section className="mm-card mp-section-card">
                            <div className="mm-section-header">
                                <h2 className="mm-section-title">Personal Information</h2>
                            </div>

                            <div className="mm-form-grid">
                                <div className="mm-form-group">
                                    <label className="mm-label" htmlFor="mp-age">
                                        Age <span className="mm-required">*</span>
                                    </label>
                                    <input
                                        id="mp-age"
                                        name="age"
                                        type="number"
                                        min="1"
                                        max="120"
                                        className="mm-input"
                                        value={form.age}
                                        onChange={handleChange}
                                        disabled={!editing}
                                        required
                                    />
                                </div>

                                <div className="mm-form-group">
                                    <label className="mm-label" htmlFor="mp-gender">
                                        Gender <span className="mm-required">*</span>
                                    </label>
                                    <select
                                        id="mp-gender"
                                        name="gender"
                                        className="mm-select"
                                        value={form.gender}
                                        onChange={handleChange}
                                        disabled={!editing}
                                        required
                                    >
                                        <option value="Female">Female</option>
                                        <option value="Male">Male</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div className="mm-form-group">
                                    <label className="mm-label" htmlFor="mp-height">
                                        Height (cm) <span className="mm-required">*</span>
                                    </label>
                                    <input
                                        id="mp-height"
                                        name="height"
                                        type="number"
                                        min="1"
                                        step="0.1"
                                        className="mm-input"
                                        value={form.height}
                                        onChange={handleChange}
                                        disabled={!editing}
                                        required
                                    />
                                </div>

                                <div className="mm-form-group">
                                    <label className="mm-label" htmlFor="mp-weight">
                                        Current Weight (kg) <span className="mm-required">*</span>
                                    </label>
                                    <input
                                        id="mp-weight"
                                        name="weight"
                                        type="number"
                                        min="1"
                                        step="0.1"
                                        className="mm-input"
                                        value={form.weight}
                                        onChange={handleChange}
                                        disabled={!editing}
                                        required
                                    />
                                </div>

                                <div className="mm-form-group mm-span-2">
                                    <label className="mm-label" htmlFor="mp-activity">
                                        Activity Level <span className="mm-required">*</span>
                                    </label>
                                    <select
                                        id="mp-activity"
                                        name="activity_level"
                                        className="mm-select"
                                        value={form.activity_level}
                                        onChange={handleChange}
                                        disabled={!editing}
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
                        </section>

                        {/* Goals */}
                        <section className="mm-card mp-section-card">
                            <div className="mm-section-header">
                                <h2 className="mm-section-title">Goals & Target</h2>
                            </div>

                            <div className="mm-form-grid">
                                <div className="mm-form-group">
                                    <label className="mm-label" htmlFor="mp-goal">
                                        Primary Goal <span className="mm-required">*</span>
                                    </label>
                                    <input
                                        id="mp-goal"
                                        name="goal"
                                        type="text"
                                        className="mm-input"
                                        value={form.goal}
                                        onChange={handleChange}
                                        disabled={!editing}
                                        required
                                    />
                                </div>

                                <div className="mm-form-group">
                                    <label className="mm-label" htmlFor="mp-target-weight">
                                        Target Weight (kg) <span className="mm-required">*</span>
                                    </label>
                                    <input
                                        id="mp-target-weight"
                                        name="target_weight"
                                        type="number"
                                        min="1"
                                        step="0.1"
                                        placeholder="Enter target weight"
                                        className="mm-input"
                                        value={form.target_weight}
                                        onChange={handleChange}
                                        disabled={!editing}
                                        required
                                    />
                                </div>

                                <div className="mm-form-group">
                                    <label className="mm-label" htmlFor="mp-timeframe">
                                        Goal Timeframe
                                    </label>
                                    <select
                                        id="mp-timeframe"
                                        name="goal_timeframe"
                                        className="mm-select"
                                        value={form.goal_timeframe}
                                        onChange={handleChange}
                                        disabled={!editing}
                                    >
                                        <option value="1 Month">1 Month</option>
                                        <option value="2 Months">2 Months</option>
                                        <option value="3 Months">3 Months</option>
                                        <option value="6 Months">6 Months</option>
                                        <option value="1 Year">1 Year</option>
                                    </select>
                                </div>

                                <div className="mm-form-group">
                                    <label className="mm-label" htmlFor="mp-reason">
                                        Reason for Goal <span className="mm-required">*</span>
                                    </label>
                                    <select
                                        id="mp-reason"
                                        name="goal_reason"
                                        className="mm-select"
                                        value={form.goal_reason}
                                        onChange={handleChange}
                                        disabled={!editing}
                                        required
                                    >
                                        <option value="Improve my overall health">Improve my overall health</option>
                                        <option value="Feel more confident">Feel more confident</option>
                                        <option value="Increase energy levels">Increase energy levels</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>
                        </section>

                        {/* Dietary & Food Preferences */}
                        <section className="mm-card mp-section-card">
                            <div className="mm-section-header">
                                <h2 className="mm-section-title">Dietary & Food Preferences</h2>
                            </div>

                            <div className="mm-form-grid">
                                <div className="mm-form-group">
                                    <label className="mm-label" htmlFor="mp-diet">
                                        Dietary Type <span className="mm-required">*</span>
                                    </label>
                                    <select
                                        id="mp-diet"
                                        name="diet_type"
                                        className="mm-select"
                                        value={form.diet_type}
                                        onChange={handleChange}
                                        disabled={!editing}
                                        required
                                    >
                                        <option value="Vegetarian">Vegetarian</option>
                                        <option value="Vegan">Vegan</option>
                                        <option value="Eggetarian">Eggetarian</option>
                                        <option value="Non-Vegetarian">Non-Vegetarian</option>
                                    </select>
                                </div>

                                <div className="mm-form-group">
                                    <label className="mm-label" htmlFor="mp-meals-per-day">
                                        Meals per Day <span className="mm-required">*</span>
                                    </label>
                                    <select
                                        id="mp-meals-per-day"
                                        name="meals_per_day"
                                        className="mm-select"
                                        value={form.meals_per_day}
                                        onChange={handleChange}
                                        disabled={!editing}
                                        required
                                    >
                                        <option value="2 Meals">2 Meals</option>
                                        <option value="3 Meals">3 Meals</option>
                                        <option value="4 Meals">4 Meals</option>
                                        <option value="5 Meals">5 Meals</option>
                                        <option value="6 Meals">6 Meals</option>
                                    </select>
                                </div>

                                <div className="mm-form-group mm-span-2">
                                    <label className="mm-label" htmlFor="mp-cuisines">
                                        Preferred Cuisines
                                    </label>
                                    <input
                                        id="mp-cuisines"
                                        name="preferred_cuisines"
                                        type="text"
                                        placeholder="e.g., Indian, Italian, Mediterranean"
                                        className="mm-input"
                                        value={form.preferred_cuisines}
                                        onChange={handleChange}
                                        disabled={!editing}
                                    />
                                    <span className="mm-hint">Separate multiple items with commas.</span>
                                </div>

                                <div className="mm-form-group">
                                    <label className="mm-label" htmlFor="mp-likes">
                                        Favourite Foods
                                    </label>
                                    <input
                                        id="mp-likes"
                                        name="likes"
                                        type="text"
                                        placeholder="e.g., Poha, Paneer, Salads"
                                        className="mm-input"
                                        value={form.likes}
                                        onChange={handleChange}
                                        disabled={!editing}
                                    />
                                </div>

                                <div className="mm-form-group">
                                    <label className="mm-label" htmlFor="mp-dislikes">
                                        Disliked Foods
                                    </label>
                                    <input
                                        id="mp-dislikes"
                                        name="dislikes"
                                        type="text"
                                        placeholder="e.g., Mushrooms"
                                        className="mm-input"
                                        value={form.dislikes}
                                        onChange={handleChange}
                                        disabled={!editing}
                                    />
                                </div>

                                <div className="mm-form-group">
                                    <label className="mm-label" htmlFor="mp-allergies">
                                        Food Allergies
                                    </label>
                                    <input
                                        id="mp-allergies"
                                        name="allergies"
                                        type="text"
                                        placeholder="e.g., Nuts, Dairy, Gluten"
                                        className="mm-input"
                                        value={form.allergies}
                                        onChange={handleChange}
                                        disabled={!editing}
                                    />
                                </div>

                                <div className="mm-form-group">
                                    <label className="mm-label" htmlFor="mp-avoided">
                                        Avoided Ingredients
                                    </label>
                                    <input
                                        id="mp-avoided"
                                        name="avoided_ingredients"
                                        type="text"
                                        placeholder="e.g., Refined Sugar, Maida"
                                        className="mm-input"
                                        value={form.avoided_ingredients}
                                        onChange={handleChange}
                                        disabled={!editing}
                                    />
                                </div>
                            </div>
                        </section>

                        {editing && (
                            <div className="mp-actions">
                                <button
                                    type="button"
                                    className="mm-btn mm-btn-outline"
                                    onClick={handleCancel}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="mm-btn mm-btn-primary"
                                    disabled={saving}
                                >
                                    {saving ? "Saving Changes..." : "Save Profile"}
                                </button>
                            </div>
                        )}
                    </form>
                </>
            )}
        </AppLayout>
    );
}

export default MyProfile;
