import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import StatusBanner from "../components/StatusBanner";
import ConfirmModal from "../components/ConfirmModal";
import { apiRequest } from "../utils/api";
import { clearSession, getUser } from "../utils/auth";
import "./Settings.css";

function Settings() {
    const navigate = useNavigate();
    const user = getUser();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [updatingPassword, setUpdatingPassword] = useState(false);

    const [sendingReset, setSendingReset] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!currentPassword || !newPassword || !confirmPassword) {
            setError("Please fill in all password fields.");
            return;
        }
        if (newPassword.length < 8) {
            setError("New password must be at least 8 characters long.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setError("New password and confirmation do not match.");
            return;
        }

        try {
            setUpdatingPassword(true);
            const data = await apiRequest("/api/auth/change-password", {
                method: "PUT",
                body: { currentPassword, newPassword }
            });
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setSuccess(data.message || "Password updated successfully!");
        } catch (err) {
            setError(err.message || "Unable to update password.");
        } finally {
            setUpdatingPassword(false);
        }
    };

    const handleSendResetLink = async () => {
        if (!user?.email) {
            setError("No registered email address found for your account.");
            return;
        }
        setError("");
        setSuccess("");
        try {
            setSendingReset(true);
            const data = await apiRequest("/api/auth/forgot-password", {
                method: "POST",
                auth: false,
                body: { email: user.email }
            });
            setSuccess(
                data.message ||
                    "A password reset link has been sent to your registered email address."
            );
        } catch (err) {
            setError(err.message || "Unable to send password reset email.");
        } finally {
            setSendingReset(false);
        }
    };

    const handleLogout = () => {
        clearSession();
        navigate("/login", { replace: true });
    };

    const profileRoute =
        user?.role === "nutritionist" ? "/nutritionist/profile" : "/customer/profile";

    return (
        <AppLayout title="Settings">
            <div className="mm-page-header">
                <div>
                    <h1 className="mm-page-title">Account Settings</h1>
                    <p className="mm-page-subtitle">
                        Review your account details, update your password, or sign out.
                    </p>
                </div>
            </div>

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

            <div className="st-grid">
                {/* Account Information */}
                <section className="mm-card">
                    <div className="mm-section-header">
                        <h2 className="mm-section-title">Account Information</h2>
                        <Link to={profileRoute} className="mm-btn mm-btn-secondary mm-btn-sm">
                            Edit Profile
                        </Link>
                    </div>

                    <div className="st-kv">
                        <div className="st-kv-row">
                            <span>Full Name</span>
                            <strong>{user?.name || "—"}</strong>
                        </div>
                        <div className="st-kv-row">
                            <span>Email Address</span>
                            <strong>{user?.email || "—"}</strong>
                        </div>
                        <div className="st-kv-row">
                            <span>Account Role</span>
                            <strong style={{ textTransform: "capitalize" }}>
                                {user?.role || "—"}
                            </strong>
                        </div>
                        <div className="st-kv-row">
                            <span>{user?.role === "customer" ? "Customer ID" : "User ID"}</span>
                            <strong>#{user?.user_id ?? "—"}</strong>
                        </div>
                    </div>

                    <hr className="mm-divider" />

                    <p className="mm-muted" style={{ marginBottom: 10 }}>
                        Forgot your current password? We can also email a reset link.
                    </p>
                    <button
                        type="button"
                        className="mm-btn mm-btn-outline mm-btn-sm"
                        onClick={handleSendResetLink}
                        disabled={sendingReset}
                    >
                        {sendingReset ? "Sending Link..." : "Send Password Reset Email"}
                    </button>
                </section>

                {/* Change Password */}
                <section className="mm-card mm-card-soft">
                    <div className="mm-section-header">
                        <h2 className="mm-section-title">Change Password</h2>
                        <span className="mm-badge mm-badge-mint">Live</span>
                    </div>

                    <form onSubmit={handleChangePassword} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                        <div className="mm-form-group">
                            <label className="mm-label" htmlFor="st-current-pw">
                                Current Password
                            </label>
                            <input
                                id="st-current-pw"
                                type="password"
                                className="mm-input"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="mm-form-group">
                            <label className="mm-label" htmlFor="st-new-pw">
                                New Password
                            </label>
                            <input
                                id="st-new-pw"
                                type="password"
                                minLength="8"
                                className="mm-input"
                                placeholder="At least 8 characters"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="mm-form-group">
                            <label className="mm-label" htmlFor="st-confirm-pw">
                                Confirm New Password
                            </label>
                            <input
                                id="st-confirm-pw"
                                type="password"
                                minLength="8"
                                className="mm-input"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="mm-btn mm-btn-primary"
                            disabled={updatingPassword}
                        >
                            {updatingPassword ? "Updating..." : "Update Password"}
                        </button>
                    </form>
                </section>

                {/* Logout */}
                <section className="mm-card st-danger-card">
                    <div>
                        <h2 className="mm-section-title">Sign Out</h2>
                        <p>
                            End your current session on this browser. You can sign back in at any time.
                        </p>
                    </div>
                    <button
                        type="button"
                        className="mm-btn mm-btn-danger"
                        onClick={() => setShowLogoutConfirm(true)}
                    >
                        Log Out
                    </button>
                </section>
            </div>

            <ConfirmModal
                open={showLogoutConfirm}
                title="Log out of MealMate?"
                message="You will be signed out and redirected to the login screen."
                confirmLabel="Log Out"
                variant="danger"
                onConfirm={handleLogout}
                onCancel={() => setShowLogoutConfirm(false)}
            />
        </AppLayout>
    );
}

export default Settings;
