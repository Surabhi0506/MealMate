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

// Customer Pages
import CustomerDashboard from "./pages/CustomerDashboard";
import WeeklyMealPlan from "./pages/WeeklyMealPlan";
import RecipeDetails from "./pages/RecipeDetails";
import SwitchMeal from "./pages/SwitchMeal";
import MyNutritionist from "./pages/MyNutritionist";
import MyProfile from "./pages/MyProfile";

// Nutritionist Pages
import NutritionistDashboard from "./pages/NutritionistDashboard";
import MyCustomers from "./pages/MyCustomers";
import CustomerDetails from "./pages/CustomerDetails";
import ManageRecipes from "./pages/ManageRecipes";
import ManageIngredients from "./pages/ManageIngredients";
import CreateMealPlan from "./pages/CreateMealPlan";
import NutritionistProfile from "./pages/NutritionistProfile";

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

                {/* Customer Routes */}
                <Route
                    path="/customer/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["customer"]} requireCompletedProfile>
                            <CustomerDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/customer/meal-plan"
                    element={
                        <ProtectedRoute allowedRoles={["customer"]} requireCompletedProfile>
                            <WeeklyMealPlan />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/customer/recipes/:recipeId"
                    element={
                        <ProtectedRoute allowedRoles={["customer"]} requireCompletedProfile>
                            <RecipeDetails />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/customer/switch-meal"
                    element={
                        <ProtectedRoute allowedRoles={["customer"]} requireCompletedProfile>
                            <SwitchMeal />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/customer/switch-meal/:mealItemId"
                    element={
                        <ProtectedRoute allowedRoles={["customer"]} requireCompletedProfile>
                            <SwitchMeal />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/customer/nutritionist"
                    element={
                        <ProtectedRoute allowedRoles={["customer"]} requireCompletedProfile>
                            <MyNutritionist />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/customer/profile"
                    element={
                        <ProtectedRoute allowedRoles={["customer"]} requireCompletedProfile>
                            <MyProfile />
                        </ProtectedRoute>
                    }
                />

                {/* Nutritionist Routes */}
                <Route
                    path="/nutritionist/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["nutritionist"]}>
                            <NutritionistDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/nutritionist/customers"
                    element={
                        <ProtectedRoute allowedRoles={["nutritionist"]}>
                            <MyCustomers />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/nutritionist/customers/:customerId"
                    element={
                        <ProtectedRoute allowedRoles={["nutritionist"]}>
                            <CustomerDetails />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/nutritionist/recipes"
                    element={
                        <ProtectedRoute allowedRoles={["nutritionist"]}>
                            <ManageRecipes />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/nutritionist/ingredients"
                    element={
                        <ProtectedRoute allowedRoles={["nutritionist"]}>
                            <ManageIngredients />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/nutritionist/recipes/:recipeId/ingredients"
                    element={
                        <ProtectedRoute allowedRoles={["nutritionist"]}>
                            <ManageIngredients />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/nutritionist/meal-plans/create"
                    element={
                        <ProtectedRoute allowedRoles={["nutritionist"]}>
                            <CreateMealPlan />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/nutritionist/meal-plans/:customerId"
                    element={
                        <ProtectedRoute allowedRoles={["nutritionist"]}>
                            <CreateMealPlan />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/nutritionist/profile"
                    element={
                        <ProtectedRoute allowedRoles={["nutritionist"]}>
                            <NutritionistProfile />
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
