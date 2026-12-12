
import {Link} from "react-router-dom";
import "../App.css";
function Home() {
    const steps = [
        {
            number: "01",
            title: "Tell us about you",
            description:
                "Share your goals, food preferences and dietary needs to get started."
        },
        {
            number: "02",
            title: "Get your diet plan",
            description:
                "Your nutritionist creates a weekly meal plan that fits your life."
        },
        {
            number: "03",
            title: "Build healthy habits",
            description:
                "Check in with your nutritionist and adapt your plan as you progress."
        }
    ];
    const faqs = [
        {
            question: "How do I get started?",
            answer:
                'Choose "Find your plan" and share your goals, tastes and dietary needs.'
        },
        {
            question: "Who creates my plan?",
            answer:
                "Your nutritionist builds a weekly plan around your goals and routine."
        },
        {
            question: "What about food allergies?",
            answer:
                "Share allergies and preferences so your nutritionist can tailor your meals."
        },
        {
            question: "Can my plan change?",
            answer:
                "Check in with your nutritionist for support and updates as your needs change."
        }
    ];
    // return (
    //     <div className="homepage">

    //         {/* NAVBAR */}
    //         <header className="navbar">
    //             <Link to="/" className="logo">
    //                 MealMate
    //             </Link>

    //             <nav className="nav-links">
    //                 <a href="#home">Home</a>
    //                 <a href="#about">About Us</a>
    //                 <a href="#how-it-works">How it works</a>
    //             </nav>

    //             <div className="nav-actions">
    //                 <Link to="/login" className="login-link">
    //                     Log In
    //                 </Link>

    //                 <Link to="/login" className="get-started">
    //                     Get started
    //                 </Link>
    //             </div>
    //         </header>
    return (
        <div className="homepage">
            {/* NAVBAR */}
            <header className="navbar">
                <Link to="/" className="logo">
                    MealMate
                </Link>
                <nav className="nav-links">
                    <a href="#home">Home</a>
                    <a href="#about">About Us</a>
                    <a href="#how-it-works">How it works</a>
                </nav>

                <div className="nav-actions">
                    <Link to="/login" className="login-link">
                        Log In
                    </Link>

                    <Link to="/login" className="get-started">
                        Get started
                    </Link>
                </div>
            </header>

            {/* HERO SECTION */}
            <section className="hero-section" id="home">
                <div className="hero-content">
                    <p className="hero-label">PERSONALISED NUTRITION, MADE SIMPLE</p>
                    <h1>Eat Well.<br/>Feel like yourself.</h1>
                    <p className="hero-description">
                        Get a diet plan tailored to your goals, tastes and lifestyle—with guidance from your nutritionist.
                    </p>
                    <Link to="/login" className="primary-button">
                        Find your plan
                    </Link>
                <a href="#how-it-works" className="explore-link">
                    Explore how it works
                </a>
                <p className="hero-note">
                    Your goals.Your tastes.Expert support.
                </p>
                  </div>
                <div className="hero-image-area">
                    <img
                        src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1000&auto=format&fit=crop&q=85"
                        alt="Healthy balanced meal"
                        className="hero-image"
                    />
                    <div className="weekly-card">

                        <p className="weekly-label">
                            YOUR WEEKLY PLAN
                        </p>
                        <h3>Balanced & feeling good</h3>
                        <p className="weekly-details">
                            7 days&nbsp; · &nbsp;21 meals&nbsp; · &nbsp;Personalized
                        </p>
                        <span className="ready-badge">
                            Ready for you
                        </span>
                    </div>
                </div>
            </section>
            {/* HOW IT WORKS */}
            <section className="steps-section" id="how-it-works">
                <h2>Your healthier routine starts here</h2>
               <p className="section-description">
                    A few simple steps. A plan built around you.
                </p>
                <div className="steps-grid">
                    {steps.map((step) => (
                        <div className="step-card" key={step.number}>
                            <span className="step-number">
                                {step.number}
                            </span>
                            <h3>{step.title}</h3>
                            <p>{step.description}</p>
                        </div>
                    ))}
                </div>
                {/* CTA */}
                <div className="cta-section">

                    <div>
                        <h2>Take the first step to eating well.</h2>
                        <p>
                            Let's get to know you and find a plan that fits your life.
                        </p>
                    </div>
                    <Link to="/login" className="cta-button">
                        Find your plan
                    </Link>
                </div>
            </section>
            {/* FAQ SECTION */}
            <section className="faq-section" id="about">
                <h2>A little clarity before you begin.</h2>
                <p className="section-description">
                    A few quick answers to help you get started.
                </p>
                <div className="faq-grid">
                    {faqs.map((faq, index) => (
                        <div className="faq-card" key={index}>
                            <h3>{faq.question}</h3>
                            <p>{faq.answer}</p>
                        </div>
                    ))}
                </div>
            </section>
            {/* FOOTER */}
            <footer className="footer">
                <div className="footer-content">
                    <div className="footer-brand">
                        <h2>MealMate</h2>
                        <p>MealMate&nbsp; · &nbsp;Built for better nutrition.</p>
                        <p>
                            Personalized plans. Everyday support.
                            <br />
                            A healthier routine, built around you.
                        </p>
                    </div>
                    <div className="footer-column">
                        <h3>Explore</h3>
                        <a href="#home">Home</a>
                        <a href="#about">About us</a>
                        <a href="#how-it-works">How it works</a>
                        <a href="#faqs">FAQs</a>
                    </div>
                    <div className="footer-column">
                        <h3>Your journey</h3>
                        <Link to="/login">Find your plan</Link>
                        <Link to="/login">Log in</Link>
                        <Link to="/login">Your nutritionist</Link>
                    </div>
                </div>
                <div className="footer-bottom">
                    <p>© 2026 MealMate. All rights reserved.</p>
                    <div>
                        <a href="#privacy">Privacy</a>
                        <a href="#terms">Terms</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
export default Home;