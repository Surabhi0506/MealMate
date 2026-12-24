
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import PersonalInfo from "./pages/PersonalInfo";
import Goals from "./pages/Goals";
import Dietary from "./pages/Dietary";
import Preferences from "./pages/Preferences";
import Review from "./pages/Review";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />

                {/* Profile Creation Flow */}
                <Route path="/profile/personal-info" element={<PersonalInfo />} />
                <Route path="/profile/goals" element={<Goals />} />
                <Route path="/profile/dietary" element={<Dietary />} />
                <Route path="/profile/preferences" element={<Preferences />} />
                <Route path="/profile/review" element={<Review />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
