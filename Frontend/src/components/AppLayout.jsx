import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { clearSession, getInitials, getUser } from "../utils/auth";
import ConfirmModal from "./ConfirmModal";
import "./AppLayout.css";

const icons = {
    dashboard: (
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
    ),
    calendar: (
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
    ),
    swap: (
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 3l4 4-4 4" />
            <path d="M20 7H4" />
            <path d="M8 21l-4-4 4-4" />
            <path d="M4 17h16" />
        </svg>
    ),
    nutritionist: (
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
        </svg>
    ),
    customers: (
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
    ),
    recipes: (
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
    ),
    ingredients: (
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
        </svg>
    ),
    planCreate: (
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="12" y1="18" x2="12" y2="12" />
            <line x1="9" y1="15" x2="15" y2="15" />
        </svg>
    ),
    settings: (
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
    ),
    logout: (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
    )
};

const CUSTOMER_LINKS = [
    { to: "/customer/dashboard", label: "Dashboard", icon: icons.dashboard },
    { to: "/customer/meal-plan", label: "Weekly Meal Plan", icon: icons.calendar },
    { to: "/customer/switch-meal", label: "Switch Meal", icon: icons.swap },
    { to: "/customer/nutritionist", label: "My Nutritionist", icon: icons.nutritionist },
    { to: "/customer/profile", label: "My Profile", icon: icons.nutritionist }
];

const NUTRITIONIST_LINKS = [
    { to: "/nutritionist/dashboard", label: "Dashboard", icon: icons.dashboard },
    { to: "/nutritionist/customers", label: "My Customers", icon: icons.customers },
    { to: "/nutritionist/recipes", label: "Manage Recipes", icon: icons.recipes },
    { to: "/nutritionist/ingredients", label: "Manage Ingredients", icon: icons.ingredients },
    { to: "/nutritionist/meal-plans/create", label: "Create Meal Plan", icon: icons.planCreate },
    { to: "/nutritionist/profile", label: "My Profile", icon: icons.nutritionist }
];

function AppLayout({ title, children }) {
    const navigate = useNavigate();
    const user = getUser();
    const role = user?.role || "customer";
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    const links = role === "nutritionist" ? NUTRITIONIST_LINKS : CUSTOMER_LINKS;
    const homeLink =
        role === "nutritionist" ? "/nutritionist/dashboard" : "/customer/dashboard";

    const handleLogout = () => {
        clearSession();
        navigate("/login", { replace: true });
    };

    const closeSidebar = () => setSidebarOpen(false);

    return (
        <div className="mm-layout mm-scope">
            <div
                className={`mm-sidebar-backdrop ${sidebarOpen ? "open" : ""}`}
                onClick={closeSidebar}
                aria-hidden="true"
            />

            <aside className={`mm-sidebar ${sidebarOpen ? "open" : ""}`}>
                <Link to={homeLink} className="mm-sidebar-brand" onClick={closeSidebar}>
                    <span className="mm-brand-mark" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                            <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                        </svg>
                    </span>
                    <span className="mm-brand-text">
                        <span className="mm-brand-name">MealMate</span>
                        <span className="mm-brand-role">
                            {role === "nutritionist" ? "Nutritionist" : "Customer"}
                        </span>
                    </span>
                </Link>

                <div className="mm-nav-group-label">Navigation</div>
                <nav className="mm-sidebar-nav" aria-label="Main navigation">
                    {links.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            className={({ isActive }) =>
                                `mm-nav-item ${isActive ? "active" : ""}`
                            }
                            onClick={closeSidebar}
                        >
                            <span className="mm-nav-icon">{item.icon}</span>
                            <span>{item.label}</span>
                        </NavLink>
                    ))}

                    <div className="mm-nav-group-label" style={{ marginTop: 18 }}>
                        Account
                    </div>
                    <NavLink
                        to="/settings"
                        className={({ isActive }) =>
                            `mm-nav-item ${isActive ? "active" : ""}`
                        }
                        onClick={closeSidebar}
                    >
                        <span className="mm-nav-icon">{icons.settings}</span>
                        <span>Settings</span>
                    </NavLink>
                </nav>

                <div className="mm-sidebar-footer">
                    <div className="mm-user-pill">
                        <span className="mm-avatar" aria-hidden="true">
                            {getInitials(user?.name || "MealMate User")}
                        </span>
                        <span className="mm-user-meta">
                            <span className="mm-user-name">
                                {user?.name || "MealMate User"}
                            </span>
                            <span className="mm-user-email">
                                {user?.email || ""}
                            </span>
                        </span>
                    </div>

                    <button
                        type="button"
                        className="mm-logout-btn"
                        onClick={() => setShowLogoutConfirm(true)}
                    >
                        {icons.logout}
                        <span>Log Out</span>
                    </button>
                </div>
            </aside>

            <div className="mm-main-shell">
                <header className="mm-topbar">
                    <div className="mm-topbar-left">
                        <button
                            type="button"
                            className="mm-mobile-toggle"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open navigation menu"
                        >
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                <line x1="3" y1="6" x2="21" y2="6" />
                                <line x1="3" y1="12" x2="21" y2="12" />
                                <line x1="3" y1="18" x2="21" y2="18" />
                            </svg>
                        </button>
                        <div className="mm-topbar-title">{title}</div>
                    </div>

                    <div className="mm-topbar-right">
                        <span className="mm-tagline-pill">
                            Your Goals, Your Meal, Your Way.
                        </span>
                        <Link to="/" className="mm-btn mm-btn-ghost mm-btn-sm">
                            Home
                        </Link>
                    </div>
                </header>

                <main className="mm-content">{children}</main>
            </div>

            <ConfirmModal
                open={showLogoutConfirm}
                title="Log out of MealMate?"
                message="You will need to sign in again with your email and password to access your dashboard."
                confirmLabel="Log Out"
                variant="danger"
                onConfirm={handleLogout}
                onCancel={() => setShowLogoutConfirm(false)}
            />
        </div>
    );
}

export default AppLayout;
