import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBanner from "../components/StatusBanner";
import EmptyState from "../components/EmptyState";
import { apiRequest } from "../utils/api";
import { getInitials } from "../utils/auth";
import "./MyNutritionist.css";

function MyNutritionist() {
    const [nutritionist, setNutritionist] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function loadNutritionist() {
            try {
                const data = await apiRequest("/api/profile/nutritionist", {
                    signal: controller.signal
                });
                setNutritionist(data.nutritionist || null);
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message || "Unable to fetch your assigned nutritionist.");
                }
            } finally {
                setLoading(false);
            }
        }

        loadNutritionist();
        return () => controller.abort();
    }, []);

    return (
        <AppLayout title="My Nutritionist">
            <div className="mm-page-header">
                <div>
                    <h1 className="mm-page-title">My Assigned Nutritionist</h1>
                    <p className="mm-page-subtitle">
                        View your nutritionist&apos;s specialization, experience, bio, and profile details.
                    </p>
                </div>
                <Link to="/customer/profile" className="mm-btn mm-btn-secondary">
                    Update My Preferences
                </Link>
            </div>

            {error && (
                <StatusBanner
                    type="error"
                    message={error}
                    onClose={() => setError("")}
                />
            )}

            {loading ? (
                <LoadingSpinner message="Loading your nutritionist's profile..." />
            ) : (
                <div className="mn-grid">
                    <section className="mm-card">
                        {!nutritionist ? (
                            <EmptyState
                                title="No nutritionist assigned yet"
                                description="Your account is not currently linked to a nutritionist. Once a nutritionist is assigned to you, their profile, specialization, and bio will appear here."
                                action={
                                    <Link to="/customer/profile" className="mm-btn mm-btn-primary mm-btn-sm">
                                        Keep My Profile Ready
                                    </Link>
                                }
                            />
                        ) : (
                            <>
                                <div className="mn-profile-header">
                                    <div className="mn-avatar-lg" aria-hidden="true" style={{ fontSize: "1.65rem", fontWeight: 800 }}>
                                        {getInitials(nutritionist.name)}
                                    </div>
                                    <div>
                                        <h2>{nutritionist.name}</h2>
                                        <p>{nutritionist.email}</p>
                                        <span
                                            className={`mm-badge ${
                                                nutritionist.is_verified
                                                    ? "mm-badge-mint"
                                                    : "mm-badge-amber"
                                            }`}
                                        >
                                            {nutritionist.is_verified
                                                ? "Verified Nutritionist"
                                                : "Assigned Nutritionist"}
                                        </span>
                                    </div>
                                </div>

                                <div className="mn-info-list">
                                    <div className="mn-info-box">
                                        <span>Specialization</span>
                                        <strong>{nutritionist.specialization || "Not specified"}</strong>
                                    </div>
                                    <div className="mn-info-box">
                                        <span>Experience</span>
                                        <strong>
                                            {nutritionist.experience_years !== null &&
                                            nutritionist.experience_years !== undefined
                                                ? `${nutritionist.experience_years} years`
                                                : "Not specified"}
                                        </strong>
                                    </div>
                                    <div className="mn-info-box">
                                        <span>Nutritionist ID</span>
                                        <strong>#{nutritionist.nutritionist_id}</strong>
                                    </div>
                                    <div className="mn-info-box">
                                        <span>Contact Email</span>
                                        <strong>{nutritionist.email}</strong>
                                    </div>
                                </div>

                                {nutritionist.bio && (
                                    <>
                                        <hr className="mm-divider" />
                                        <h3 className="mm-section-title" style={{ marginBottom: 8 }}>
                                            About {nutritionist.name}
                                        </h3>
                                        <p
                                            style={{
                                                margin: 0,
                                                fontSize: "0.92rem",
                                                color: "var(--mm-text-secondary)",
                                                lineHeight: 1.65,
                                                whiteSpace: "pre-line"
                                            }}
                                        >
                                            {nutritionist.bio}
                                        </p>
                                    </>
                                )}
                            </>
                        )}
                    </section>

                    <section className="mm-card mm-card-soft">
                        <div className="mm-section-header">
                            <h2 className="mm-section-title">How MealMate Connects You</h2>
                        </div>

                        <ul className="mn-expect-list">
                            <li>
                                <span className="mn-dot" />
                                <span>
                                    Your nutritionist reviews your age, height, weight, goals,
                                    dietary preferences, likes, dislikes, and allergies.
                                </span>
                            </li>
                            <li>
                                <span className="mn-dot" />
                                <span>
                                    They design a personalized weekly meal plan tailored around
                                    your preferred cuisines and daily calorie target.
                                </span>
                            </li>
                            <li>
                                <span className="mn-dot" />
                                <span>
                                    Keep your profile up to date so any future meal plan updates
                                    reflect your latest preferences accurately.
                                </span>
                            </li>
                        </ul>

                        <div style={{ marginTop: 20, display: "flex", gap: 10, flexWrap: "wrap" }}>
                            <Link to="/customer/profile" className="mm-btn mm-btn-primary mm-btn-sm">
                                Review My Profile
                            </Link>
                            <Link to="/customer/meal-plan" className="mm-btn mm-btn-outline mm-btn-sm">
                                View Meal Plan
                            </Link>
                        </div>
                    </section>
                </div>
            )}
        </AppLayout>
    );
}

export default MyNutritionist;
