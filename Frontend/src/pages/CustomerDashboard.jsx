import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBanner from "../components/StatusBanner";
import { apiRequest, splitCsv } from "../utils/api";
import { getUser } from "../utils/auth";
import "./CustomerDashboard.css";

const MEAL_SLOTS = [
    { key: "breakfast", label: "Breakfast", badge: "Morning", badgeClass: "mm-badge-amber" },
    { key: "lunch", label: "Lunch", badge: "Midday", badgeClass: "mm-badge-mint" },
    { key: "snacks", label: "Snacks", badge: "Light bite", badgeClass: "mm-badge-purple" },
    { key: "dinner", label: "Dinner", badge: "Evening", badgeClass: "mm-badge-sky" }
];

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
}

function getTodayIso() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

function formatDayShort(dateStr) {
    const d = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { weekday: "short" });
}

function CustomerDashboard() {
    const storedUser = getUser();
    const [profile, setProfile] = useState(null);
    const [mealPlan, setMealPlan] = useState(null);
    const [items, setItems] = useState([]);
    const [nutritionist, setNutritionist] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function loadDashboard() {
            try {
                const [profileRes, planRes, nutrRes] = await Promise.all([
                    apiRequest("/api/profile/", { signal: controller.signal }),
                    apiRequest("/api/meal-plans/my-plan", { signal: controller.signal }),
                    apiRequest("/api/profile/nutritionist", { signal: controller.signal })
                ]);
                setProfile(profileRes.profile || null);
                setMealPlan(planRes.mealPlan || null);
                setItems(planRes.items || []);
                setNutritionist(nutrRes.nutritionist || null);
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message || "Unable to load your dashboard.");
                }
            } finally {
                setLoading(false);
            }
        }

        loadDashboard();
        return () => controller.abort();
    }, []);

    const todayIso = getTodayIso();

    const { focusDate, todayItems, todayCalories, weekDays } = useMemo(() => {
        const uniqueDates = Array.from(new Set(items.map((it) => it.meal_date))).sort();
        const activeDate = uniqueDates.includes(todayIso)
            ? todayIso
            : uniqueDates[0] || todayIso;

        const dayItems = items.filter((it) => it.meal_date === activeDate);
        const dayKcal = dayItems.reduce(
            (sum, it) => sum + (Number(it.planned_calories ?? it.calories) || 0),
            0
        );

        const weekSummary = uniqueDates.slice(0, 7).map((dateStr) => {
            const list = items.filter((it) => it.meal_date === dateStr);
            const total = list.reduce(
                (s, it) => s + (Number(it.planned_calories ?? it.calories) || 0),
                0
            );
            return {
                date: dateStr,
                dayShort: formatDayShort(dateStr),
                count: list.length,
                calories: Math.round(total),
                isToday: dateStr === todayIso
            };
        });

        return {
            focusDate: activeDate,
            todayItems: dayItems,
            todayCalories: Math.round(dayKcal),
            weekDays: weekSummary
        };
    }, [items, todayIso]);

    const displayName = profile?.name || storedUser?.name || "there";
    const firstName = displayName.split(" ")[0];
    const allergies = splitCsv(profile?.allergies);
    const cuisines = splitCsv(profile?.preferred_cuisines);

    const getSlotItem = (slotKey) => {
        return todayItems.find((it) =>
            (it.meal_type || "").toLowerCase().includes(slotKey.replace(/s$/, ""))
        );
    };

    return (
        <AppLayout title="Customer Dashboard">
            {loading ? (
                <LoadingSpinner message="Loading your MealMate dashboard..." />
            ) : (
                <>
                    {error && (
                        <StatusBanner
                            type="error"
                            title="Could not load dashboard"
                            message={error}
                            onClose={() => setError("")}
                        />
                    )}

                    {/* Welcome Banner */}
                    <section className="cd-hero">
                        <div>
                            <span className="cd-hero-eyebrow">
                                Personalised Wellness Hub
                                {(profile?.user_id || storedUser?.user_id)
                                    ? ` · Customer ID #${profile?.user_id || storedUser?.user_id}`
                                    : ""}
                            </span>
                            <h1>
                                {getGreeting()}, {firstName}!
                            </h1>
                            <p>
                                Stay aligned with your{" "}
                                {profile?.goal
                                    ? profile.goal.toLowerCase()
                                    : "nutrition"}{" "}
                                goals. Review your dietary profile, check today&apos;s
                                planned meals, and connect with your nutritionist.
                            </p>
                            <div className="cd-hero-actions">
                                <Link
                                    to="/customer/meal-plan"
                                    className="mm-btn cd-hero-btn-light"
                                >
                                    View Weekly Meal Plan
                                </Link>
                                <Link
                                    to="/customer/profile"
                                    className="mm-btn cd-hero-btn-glass"
                                >
                                    Edit My Profile
                                </Link>
                            </div>
                        </div>
                        <div className="cd-hero-media">
                            <img
                                src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80"
                                alt="Balanced healthy meal bowl"
                            />
                        </div>
                    </section>

                    {/* Stats Overview */}
                    <section className="cd-stats-grid" aria-label="Dashboard statistics">
                        <div className="cd-stat-card">
                            <div className="cd-stat-top">
                                <span className="cd-stat-label">Daily Calorie Target</span>
                                <span className="cd-stat-icon">
                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M12 2c1 4 4 6 4 10a4 4 0 1 1-8 0c0-2 1-3 2-5" />
                                    </svg>
                                </span>
                            </div>
                            <span className="cd-stat-value">
                                {mealPlan?.daily_calorie_target
                                    ? `${mealPlan.daily_calorie_target} kcal`
                                    : "Not set"}
                            </span>
                            <span className="cd-stat-note">
                                {mealPlan
                                    ? `${mealPlan.start_date} to ${mealPlan.end_date}`
                                    : "No active meal plan yet"}
                            </span>
                        </div>

                        <div className="cd-stat-card">
                            <div className="cd-stat-top">
                                <span className="cd-stat-label">
                                    {focusDate === todayIso ? "Today's Planned Intake" : `Planned (${focusDate})`}
                                </span>
                                <span className="cd-stat-icon mint">
                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="12" r="9" />
                                        <polyline points="12 7 12 12 15 15" />
                                    </svg>
                                </span>
                            </div>
                            <span className="cd-stat-value">{todayCalories} kcal</span>
                            <span className="cd-stat-note">
                                {todayItems.length} meal{todayItems.length === 1 ? "" : "s"} scheduled
                            </span>
                        </div>

                        <div className="cd-stat-card">
                            <div className="cd-stat-top">
                                <span className="cd-stat-label">Current Weight</span>
                                <span className="cd-stat-icon amber">
                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M12 3v18M3 12h18" />
                                    </svg>
                                </span>
                            </div>
                            <span className="cd-stat-value">
                                {profile?.weight ? `${profile.weight} kg` : "—"}
                            </span>
                            <span className="cd-stat-note">
                                {profile?.target_weight
                                    ? `Target: ${profile.target_weight} kg`
                                    : profile?.height
                                    ? `Height: ${profile.height} cm`
                                    : "Update in profile"}
                            </span>
                        </div>

                        <div className="cd-stat-card">
                            <div className="cd-stat-top">
                                <span className="cd-stat-label">Diet Preference</span>
                                <span className="cd-stat-icon sky">
                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                                    </svg>
                                </span>
                            </div>
                            <span className="cd-stat-value" style={{ fontSize: "1.2rem" }}>
                                {profile?.diet_type || "Not set"}
                            </span>
                            <span className="cd-stat-note">
                                {profile?.meals_per_day || profile?.activity_level || "Activity not set"}
                            </span>
                        </div>
                    </section>

                    {/* Today's Meals + Side Stack */}
                    <div className="cd-main-grid">
                        <section className="mm-card">
                            <div className="mm-section-header">
                                <div>
                                    <h2 className="mm-section-title">
                                        {focusDate === todayIso
                                            ? "Today's Meal Overview"
                                            : `Meal Overview (${focusDate})`}
                                    </h2>
                                    <p className="mm-muted" style={{ margin: "2px 0 0" }}>
                                        Breakfast, lunch, snacks, and dinner slots
                                    </p>
                                </div>
                                <Link
                                    to="/customer/meal-plan"
                                    className="mm-btn mm-btn-secondary mm-btn-sm"
                                >
                                    Full Week →
                                </Link>
                            </div>

                            <div className="cd-meal-slots">
                                {MEAL_SLOTS.map((slot) => {
                                    const meal = getSlotItem(slot.key);
                                    return (
                                        <div className="cd-meal-slot" key={slot.key}>
                                            <div className="cd-meal-slot-header">
                                                <span className="cd-meal-slot-name">{slot.label}</span>
                                                <span className={`mm-badge ${slot.badgeClass}`}>
                                                    {meal ? `${Math.round(Number(meal.planned_calories ?? meal.calories))} kcal` : slot.badge}
                                                </span>
                                            </div>
                                            {meal ? (
                                                <>
                                                    <p style={{ color: "var(--mm-text)", fontWeight: 600 }}>
                                                        {meal.recipe_name}
                                                    </p>
                                                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                                                        <Link
                                                            to={`/customer/recipes/${meal.recipe_id}`}
                                                            className="mm-btn mm-btn-ghost mm-btn-sm"
                                                            style={{ paddingLeft: 0 }}
                                                        >
                                                            Recipe →
                                                        </Link>
                                                        <Link
                                                            to={`/customer/switch-meal/${meal.meal_item_id}`}
                                                            className="mm-btn mm-btn-ghost mm-btn-sm"
                                                            style={{ paddingLeft: 0 }}
                                                        >
                                                            Switch
                                                        </Link>
                                                    </div>
                                                </>
                                            ) : (
                                                <p>No recipe assigned yet.</p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        <div className="cd-side-stack">
                            <section className="mm-card mm-card-soft">
                                <div className="mm-section-header">
                                    <h2 className="mm-section-title">My Nutritionist</h2>
                                    <span
                                        className={`mm-badge ${
                                            nutritionist ? "mm-badge-mint" : "mm-badge-neutral"
                                        }`}
                                    >
                                        {nutritionist
                                            ? nutritionist.is_verified
                                                ? "Verified"
                                                : "Assigned"
                                            : "Unassigned"}
                                    </span>
                                </div>

                                <div className="cd-nutritionist-box">
                                    <span className="cd-nutritionist-avatar" aria-hidden="true">
                                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                                            <circle cx="12" cy="7" r="4" />
                                        </svg>
                                    </span>
                                    <div>
                                        <h4>{nutritionist ? nutritionist.name : "No Nutritionist Assigned"}</h4>
                                        <p>
                                            {nutritionist
                                                ? nutritionist.specialization || nutritionist.email
                                                : "Ask your nutritionist to link your account."}
                                        </p>
                                    </div>
                                </div>

                                <Link
                                    to="/customer/nutritionist"
                                    className="mm-btn mm-btn-outline mm-btn-sm"
                                    style={{ width: "100%" }}
                                >
                                    View Nutritionist Details
                                </Link>
                            </section>

                            <section className="mm-card">
                                <div className="mm-section-header">
                                    <h2 className="mm-section-title">Your Profile Snapshot</h2>
                                    <Link
                                        to="/customer/profile"
                                        className="mm-btn mm-btn-ghost mm-btn-sm"
                                    >
                                        Edit
                                    </Link>
                                </div>

                                <div className="cd-profile-kv">
                                    <div className="cd-kv-item">
                                        <span className="cd-kv-label">Goal</span>
                                        <span className="cd-kv-value">{profile?.goal || "—"}</span>
                                    </div>
                                    <div className="cd-kv-item">
                                        <span className="cd-kv-label">Age</span>
                                        <span className="cd-kv-value">
                                            {profile?.age ? `${profile.age} yrs` : "—"}
                                        </span>
                                    </div>
                                </div>

                                {cuisines.length > 0 && (
                                    <div style={{ marginBottom: 10 }}>
                                        <span className="cd-kv-label">Preferred Cuisines</span>
                                        <div className="mm-chip-list" style={{ marginTop: 6 }}>
                                            {cuisines.map((c) => (
                                                <span className="mm-chip mm-chip-mint" key={c}>
                                                    {c}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {allergies.length > 0 && (
                                    <div>
                                        <span className="cd-kv-label">Allergies</span>
                                        <div className="mm-chip-list" style={{ marginTop: 6 }}>
                                            {allergies.map((a) => (
                                                <span className="mm-chip mm-chip-danger" key={a}>
                                                    {a}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </section>
                        </div>
                    </div>

                    {/* Weekly Plan Preview */}
                    <section className="mm-card">
                        <div className="mm-section-header">
                            <div>
                                <h2 className="mm-section-title">Weekly Meal Plan Preview</h2>
                                <p className="mm-muted" style={{ margin: "2px 0 0" }}>
                                    {mealPlan
                                        ? `Plan dates: ${mealPlan.start_date} to ${mealPlan.end_date}`
                                        : "Your assigned weekly plan will appear here"}
                                </p>
                            </div>
                            <Link
                                to="/customer/meal-plan"
                                className="mm-btn mm-btn-primary mm-btn-sm"
                            >
                                Open Weekly Plan
                            </Link>
                        </div>

                        {weekDays.length === 0 ? (
                            <p className="mm-muted" style={{ margin: 0 }}>
                                No meals have been assigned by your nutritionist yet.
                            </p>
                        ) : (
                            <div className="cd-week-strip">
                                {weekDays.map((day) => (
                                    <div
                                        key={day.date}
                                        className={`cd-day-pill ${day.isToday ? "today" : ""}`}
                                    >
                                        <span className="cd-day-short">
                                            {day.dayShort} {day.isToday ? "• Today" : ""}
                                        </span>
                                        <span className="cd-day-status">
                                            {day.count} meal{day.count === 1 ? "" : "s"} · {day.calories} kcal
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Quick Access */}
                    <section className="cd-quick-links" aria-label="Quick access">
                        <Link to="/customer/meal-plan" className="cd-quick-card">
                            <span className="cd-quick-icon">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="3" y="4" width="18" height="18" rx="2" />
                                    <line x1="3" y1="10" x2="21" y2="10" />
                                </svg>
                            </span>
                            <div>
                                <strong>Weekly Meal Plan</strong>
                                <span>Browse all 7 days of meals</span>
                            </div>
                        </Link>

                        <Link to="/customer/switch-meal" className="cd-quick-card">
                            <span className="cd-quick-icon">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M16 3l4 4-4 4" />
                                    <path d="M20 7H4" />
                                    <path d="M8 21l-4-4 4-4" />
                                    <path d="M4 17h16" />
                                </svg>
                            </span>
                            <div>
                                <strong>Quick Recipe Switch</strong>
                                <span>Swap a planned meal</span>
                            </div>
                        </Link>

                        <Link to="/customer/profile" className="cd-quick-card">
                            <span className="cd-quick-icon">
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                            </span>
                            <div>
                                <strong>My Profile</strong>
                                <span>Update goals & preferences</span>
                            </div>
                        </Link>
                    </section>
                </>
            )}
        </AppLayout>
    );
}

export default CustomerDashboard;
