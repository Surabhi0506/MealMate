import { Link } from "react-router-dom";
import { getDashboardPath, isAuthenticated } from "../utils/auth";
import "./NotFound.css";

function NotFound() {
    const loggedIn = isAuthenticated();
    const backPath = loggedIn ? getDashboardPath() : "/";
    const backLabel = loggedIn ? "Back to Dashboard" : "Back to Home";

    return (
        <main className="nf-page mm-scope">
            <div className="nf-card">
                <span className="nf-badge">MealMate</span>
                <div className="nf-code">404</div>
                <h1>Page Not Found</h1>
                <p>
                    The page you&apos;re looking for doesn&apos;t exist or may have been moved.
                    Let&apos;s get you back on track with your meal-planning journey.
                </p>
                <div className="nf-actions">
                    <Link to={backPath} className="mm-btn mm-btn-primary mm-btn-lg">
                        {backLabel}
                    </Link>
                    {!loggedIn && (
                        <Link to="/login" className="mm-btn mm-btn-outline mm-btn-lg">
                            Log In
                        </Link>
                    )}
                </div>
            </div>
        </main>
    );
}

export default NotFound;
