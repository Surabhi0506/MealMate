import { getToken, clearSession } from "./auth";

export const API_BASE_URL =
    (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

/**
 * Shared fetch wrapper for MealMate backend endpoints.
 * Automatically attaches JWT token when auth=true and throws structured errors.
 */
export async function apiRequest(
    path,
    { method = "GET", body, auth = true, signal } = {}
) {
    const headers = {};

    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    if (auth) {
        const token = getToken();
        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }
    }

    let response;
    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined,
            signal
        });
    } catch (err) {
        if (err.name === "AbortError") throw err;
        const networkError = new Error(
            "Unable to reach the MealMate server. Please make sure the backend is running."
        );
        networkError.status = 0;
        throw networkError;
    }

    let data;
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
        data = await response.json();
    } else {
        const text = await response.text();
        data = text ? { message: text } : null;
    }

    if (response.status === 401 && auth) {
        clearSession();
    }

    if (!response.ok) {
        const error = new Error(
            data?.message || `Request failed (${response.status})`
        );
        error.status = response.status;
        error.data = data;
        throw error;
    }

    return data;
}

/**
 * Helper to split comma-separated backend text fields into clean string arrays.
 */
export function splitCsv(value) {
    if (Array.isArray(value)) return value.filter(Boolean);
    if (!value || typeof value !== "string") return [];
    return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
}

/**
 * Neutral food photography fallbacks keyed by meal type for recipes
 * (used only because the backend recipes table does not store an image URL).
 */
export function getMealVisual(mealType = "") {
    const key = mealType.toLowerCase();
    if (key.includes("breakfast")) {
        return "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800&auto=format&fit=crop&q=80";
    }
    if (key.includes("lunch")) {
        return "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80";
    }
    if (key.includes("snack")) {
        return "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=800&auto=format&fit=crop&q=80";
    }
    if (key.includes("dinner")) {
        return "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&auto=format&fit=crop&q=80";
    }
    return "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=800&auto=format&fit=crop&q=80";
}

/**
 * Resolves a recipe's stored image_url (either relative /uploads/... served by the
 * backend or an external https:// URL) and falls back to meal-type photography.
 */
export function resolveImageUrl(imageUrl, mealType = "") {
    if (typeof imageUrl === "string" && imageUrl.trim()) {
        const clean = imageUrl.trim();
        if (/^https?:\/\//i.test(clean) || clean.startsWith("data:image/")) {
            return clean;
        }
        if (clean.startsWith("/")) {
            return `${API_BASE_URL}${clean}`;
        }
        return `${API_BASE_URL}/${clean}`;
    }
    return getMealVisual(mealType);
}
