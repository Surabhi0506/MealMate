import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";

// Public & Auth Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

// Customer Profile Creation Flow
import PersonalInfo from "./pages/PersonalInfo";
import Goals from "./pages/Goals";
import Dietary from "./pages/Dietary";
import Preferences from "./pages/Preferences";
import Review from "./pages/Review";

// Shared Pages
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />

                {/* Customer Profile Creation Flow */}
                <Route
                    path="/profile/personal-info"
                    element={
                        <ProtectedRoute allowedRoles={["customer"]}>
                            <PersonalInfo />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/profile/goals"
                    element={
                        <ProtectedRoute allowedRoles={["customer"]}>
                            <Goals />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/profile/dietary"
                    element={
                        <ProtectedRoute allowedRoles={["customer"]}>
                            <Dietary />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/profile/preferences"
                    element={
                        <ProtectedRoute allowedRoles={["customer"]}>
                            <Preferences />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/profile/review"
                    element={
                        <ProtectedRoute allowedRoles={["customer"]}>
                            <Review />
                        </ProtectedRoute>
                    }
                />

                {/* Shared Authenticated Routes */}
                <Route
                    path="/settings"
                    element={
                        <ProtectedRoute allowedRoles={["customer", "nutritionist"]}>
                            <Settings />
                        </ProtectedRoute>
                    }
                />

                {/* 404 Fallback */}
                <Route path="*" element={<NotFound />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
