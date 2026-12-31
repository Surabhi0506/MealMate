import { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBanner from "../components/StatusBanner";
import { apiRequest } from "../utils/api";
import { getInitials } from "../utils/auth";
import "./NutritionistProfile.css";

function NutritionistProfile() {
    const [profile, setProfile] = useState(null);
    const [form, setForm] = useState({
        specialization: "",
        experience_years: "",
        bio: ""
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function loadProfile() {
            try {
                setLoading(true);
                setError("");
                const data = await apiRequest("/api/nutritionist/profile", {
                    signal: controller.signal
                });
                const p = data.profile || {};
                setProfile(p);
                setForm({
                    specialization: p.specialization || "",
                    experience_years:
                        p.experience_years !== null && p.experience_years !== undefined
                            ? String(p.experience_years)
                            : "",
                    bio: p.bio || ""
                });
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message || "Unable to fetch nutritionist profile.");
                }
            } finally {
                setLoading(false);
            }
        }

        loadProfile();
        return () => controller.abort();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (
            form.experience_years !== "" &&
            (!Number.isFinite(Number(form.experience_years)) ||
                Number(form.experience_years) < 0)
        ) {
            setError("Years of experience must be a valid non-negative number.");
            return;
        }

        try {
            setSaving(true);
            const payload = {
                specialization: form.specialization.trim(),
                bio: form.bio.trim()
            };
            if (form.experience_years !== "") {
                payload.experience_years = Number(form.experience_years);
            }

            const data = await apiRequest("/api/nutritionist/profile", {
                method: "PUT",
                body: payload
            });

            setProfile((prev) => ({
                ...prev,
                ...(data.profile || {})
            }));
            setSuccess("Your nutritionist profile has been updated!");
        } catch (err) {
            setError(err.message || "Unable to update profile.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <AppLayout title="Nutritionist Profile">
            <div className="mm-page-header">
                <div>
                    <h1 className="mm-page-title">My Nutritionist Profile</h1>
                    <p className="mm-page-subtitle">
                        Keep your specialization, experience, and bio updated for your customers.
                    </p>
                </div>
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

                    <div className="np-grid">
                        <section className="mm-card np-summary-card">
                            <div className="np-avatar-lg">
                                {getInitials(profile?.name || "Nutritionist")}
                            </div>
                            <h2>{profile?.name || "Nutritionist"}</h2>
                            <p>{profile?.email}</p>
                            <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
                                <span
                                    className={`mm-badge ${
                                        profile?.is_verified
                                            ? "mm-badge-mint"
                                            : "mm-badge-amber"
                                    }`}
                                >
                                    {profile?.is_verified ? "Verified" : "Pending Verification"}
                                </span>
                                {profile?.specialization && (
                                    <span className="mm-badge mm-badge-purple">
                                        {profile.specialization}
                                    </span>
                                )}
                            </div>

                            <div className="np-id-box">
                                <span>Nutritionist ID</span>
                                <strong>#{profile?.nutritionist_id ?? "—"}</strong>
                                <small>Share this ID with customers when assigning them to you.</small>
                            </div>
                        </section>

                        <section className="mm-card">
                            <div className="mm-section-header">
                                <h2 className="mm-section-title">Edit Professional Details</h2>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="mm-form-grid">
                                    <div className="mm-form-group mm-span-2">
                                        <label className="mm-label" htmlFor="np-specialization">
                                            Specialization
                                        </label>
                                        <input
                                            id="np-specialization"
                                            name="specialization"
                                            type="text"
                                            className="mm-input"
                                            placeholder="e.g., Clinical Weight Management, Sports Nutrition"
                                            value={form.specialization}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="mm-form-group mm-span-2">
                                        <label className="mm-label" htmlFor="np-experience">
                                            Years of Experience
                                        </label>
                                        <input
                                            id="np-experience"
                                            name="experience_years"
                                            type="number"
                                            min="0"
                                            className="mm-input"
                                            placeholder="e.g., 5"
                                            value={form.experience_years}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="mm-form-group mm-span-2">
                                        <label className="mm-label" htmlFor="np-bio">
                                            Professional Bio
                                        </label>
                                        <textarea
                                            id="np-bio"
                                            name="bio"
                                            className="mm-textarea"
                                            rows="5"
                                            placeholder="Introduce your approach to nutrition, certifications, and how you help clients..."
                                            value={form.bio}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                <div className="np-form-actions">
                                    <button
                                        type="submit"
                                        className="mm-btn mm-btn-primary"
                                        disabled={saving}
                                    >
                                        {saving ? "Saving..." : "Save Profile"}
                                    </button>
                                </div>
                            </form>
                        </section>
                    </div>
                </>
            )}
        </AppLayout>
    );
}

export default NutritionistProfile;
