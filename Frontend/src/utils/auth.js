// Authentication & session helpers using sessionStorage (matching existing Login/Signup flow)

const TOKEN_KEY = "token";
const USER_KEY = "mealMateUser";
const PROFILE_COMPLETED_KEY = "profileCompleted";
const NUTRITIONIST_ID_KEY = "nutritionistId";

const DRAFT_KEYS = [
    "profilePersonalInfo",
    "profileGoals",
    "profileDietary",
    "profilePreferences",
    "mealMateProfile"
];

export function getToken() {
    return sessionStorage.getItem(TOKEN_KEY);
}

export function getUser() {
    try {
        const raw = sessionStorage.getItem(USER_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function updateStoredUser(partial) {
    const current = getUser() || {};
    const updated = { ...current, ...partial };
    sessionStorage.setItem(USER_KEY, JSON.stringify(updated));
    return updated;
}

export function isProfileCompleted() {
    const user = getUser();
    if (user && typeof user.profile_completed === "boolean") {
        return user.profile_completed;
    }
    return sessionStorage.getItem(PROFILE_COMPLETED_KEY) === "true";
}

export function getRole() {
    return getUser()?.role || null;
}

export function isAuthenticated() {
    return Boolean(getToken() && getUser());
}

export function getDashboardPath(role = getRole()) {
    if (role === "nutritionist") return "/nutritionist/dashboard";
    if (role === "customer") {
        return isProfileCompleted() ? "/customer/dashboard" : "/profile/personal-info";
    }
    return "/login";
}

export function clearProfileDrafts() {
    DRAFT_KEYS.forEach((key) => sessionStorage.removeItem(key));
}

export function clearSession() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(PROFILE_COMPLETED_KEY);
    sessionStorage.removeItem(NUTRITIONIST_ID_KEY);
    clearProfileDrafts();
}

export function getInitials(name = "") {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "M";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
