import { useState } from "react";
import { Link } from "react-router-dom";
import "../App.css";

function Home() {
    const [openFaq, setOpenFaq] = useState(0);

    const features = [
        {
            title: "Tailored to Your Goals",
            description:
                "Set your target weight, timeframe, and activity level so every plan aligns with your lifestyle.",
            icon: (
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="9" />
                    <circle cx="12" cy="12" r="5" />
                    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                </svg>
            )
        },
        {
            title: "Allergy & Taste Safe",
            description:
                "Share food allergies, likes, dislikes, and avoided ingredients for safe, enjoyable meals.",
            icon: (
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="m9 12 2 2 4-4" />
                </svg>
            )
        },
        {
            title: "Easy Meal Switching",
            description:
                "Need variety? Swap any planned meal with nutritionist-approved alternatives in seconds.",
            icon: (
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 3l4 4-4 4" />
                    <path d="M20 7H4" />
                    <path d="M8 21l-4-4 4-4" />
                    <path d="M4 17h16" />
                </svg>
            )
        },
        {
            title: "Clear Macro Breakdown",
            description:
                "See calories, protein, carbs, fats, ingredients, and step-by-step instructions on every recipe.",
            icon: (
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                </svg>
            )
        }
    ];

    const steps = [
        {
            number: "01",
            title: "Tell us about you",
            description:
                "Create your profile with your weight goals, preferred cuisines, allergies, and daily meal routine."
        },
        {
            number: "02",
            title: "Get your weekly plan",
            description:
                "Your assigned nutritionist builds a personalized 7-day meal plan with balanced recipes and macros."
        },
        {
            number: "03",
            title: "Build healthy habits",
            description:
                "Follow clear recipes, switch meals when needed, and stay guided by your nutritionist every week."
        }
    ];

    const faqs = [
        {
            question: "How do I get started with MealMate?",
            answer:
                'Click "Find your plan" to create your free account, fill in your goals, tastes, and dietary needs, and get connected to your nutritionist workspace.'
        },
        {
            question: "Who creates my weekly meal plan?",
            answer:
                "Your assigned nutritionist reviews your profile, preferences, and calorie requirements to craft a balanced 7-day plan specifically for you."
        },
        {
            question: "What if I have food allergies or dislikes?",
            answer:
                "You can record allergies, disliked foods, and avoided ingredients right in your profile so your nutritionist can tailor every meal safely."
        },
        {
            question: "Can I swap a meal if I want something different?",
            answer:
                "Yes. Use the Switch Meal feature to browse alternative recipes created by your nutritionist and swap your planned dish with one click."
        }
    ];

    return (
        <div className="homepage">
            {/* NAVBAR */}
            <header className="navbar">
                <Link to="/" className="logo">
                    <span className="logo-mark" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                            <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                        </svg>
                    </span>
                    <span>MealMate</span>
                </Link>

                <nav className="nav-links" aria-label="Primary navigation">
                    <a href="#home">Home</a>
                    <a href="#features">Features</a>
                    <a href="#how-it-works">How it works</a>
                    <a href="#faqs">FAQs</a>
                </nav>

                <div className="nav-actions">
                    <Link to="/login" className="login-link">
                        Log In
                    </Link>
                    <Link to="/signup" className="get-started">
                        Get started
                    </Link>
                </div>
            </header>

            {/* HERO SECTION */}
            <section className="hero-section" id="home">
                <div className="hero-glow hero-glow-left" aria-hidden="true" />
                <div className="hero-glow hero-glow-right" aria-hidden="true" />

                <div className="hero-inner">
                    <div className="hero-content">
                        <span className="hero-label">
                            <span className="hero-label-dot" aria-hidden="true" />
                            PERSONALISED NUTRITION, MADE SIMPLE
                        </span>
                        <h1>
                            Eat Well.
                            <br />
                            Feel like <span className="hero-accent">yourself.</span>
                        </h1>
                        <p className="hero-description">
                            Get a personalized weekly diet plan tailored to your goals,
                            tastes, and lifestyle—with direct guidance from your
                            dedicated nutritionist.
                        </p>

                        <div className="hero-cta-row">
                            <Link to="/signup" className="primary-button">
                                Find your plan
                                <span aria-hidden="true">→</span>
                            </Link>
                            <a href="#how-it-works" className="secondary-button">
                                See how it works
                            </a>
                        </div>

                        <div className="hero-trust-row">
                            <span>
                                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                                Allergy-safe planning
                            </span>
                            <span>
                                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                                7-day structured menus
                            </span>
                            <span>
                                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                                Real nutritionist support
                            </span>
                        </div>
                    </div>

                    <div className="hero-image-area">
                        <div className="hero-image-frame">
                            <img
                                src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1000&auto=format&fit=crop&q=85"
                                alt="Healthy balanced meal bowl"
                                className="hero-image"
                            />
                        </div>

                        <div className="floating-chip-top">
                            <span className="floating-chip-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2">
                                    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                                </svg>
                            </span>
                            <div>
                                <strong>100% Personalized</strong>
                                <span>Built around your diet</span>
                            </div>
                        </div>

                        <div className="weekly-card">
                            <div className="weekly-card-top">
                                <p className="weekly-label">YOUR WEEKLY PLAN</p>
                                <span className="ready-badge">Ready for you</span>
                            </div>
                            <h3>Balanced &amp; feeling good</h3>
                            <p className="weekly-details">
                                7 days · Breakfast to dinner · Macro-balanced
                            </p>
                            <div className="weekly-progress-track" aria-hidden="true">
                                <div className="weekly-progress-fill" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FEATURES */}
            <section className="features-section" id="features">
                <div className="section-container">
                    <div className="section-head-centered">
                        <span className="section-eyebrow">WHY MEALMATE</span>
                        <h2>Designed around real life, not strict rules</h2>
                        <p className="section-description">
                            Everything customers and nutritionists need to plan, organize,
                            and enjoy healthier eating every single week.
                        </p>
                    </div>

                    <div className="features-grid">
                        {features.map((feature) => (
                            <article className="feature-card" key={feature.title}>
                                <span className="feature-icon" aria-hidden="true">
                                    {feature.icon}
                                </span>
                                <h3>{feature.title}</h3>
                                <p>{feature.description}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS */}
            <section className="steps-section" id="how-it-works">
                <div className="section-container">
                    <div className="section-head-left">
                        <span className="section-eyebrow">HOW IT WORKS</span>
                        <h2>Your healthier routine starts here</h2>
                        <p className="section-description">
                            Three simple steps from signing up to enjoying a balanced plan built around you.
                        </p>
                    </div>

                    <div className="steps-grid">
                        {steps.map((step) => (
                            <article className="step-card" key={step.number}>
                                <div className="step-card-top">
                                    <span className="step-number">{step.number}</span>
                                    <span className="step-line" aria-hidden="true" />
                                </div>
                                <h3>{step.title}</h3>
                                <p>{step.description}</p>
                            </article>
                        ))}
                    </div>

                    {/* DUAL ROLE CARDS */}
                    <div className="roles-grid">
                        <div className="role-card role-card-light">
                            <span className="role-tag">For Customers</span>
                            <h3>Follow a plan that actually fits your tastes</h3>
                            <p>
                                Share your dietary choices once, receive weekly meal plans with
                                clear macros and recipes, and switch dishes whenever you like.
                            </p>
                            <Link to="/signup" className="role-btn role-btn-green">
                                Start Your Journey →
                            </Link>
                        </div>

                        <div className="role-card role-card-dark">
                            <span className="role-tag role-tag-light">For Nutritionists</span>
                            <h3>Manage customers, recipes &amp; plans effortlessly</h3>
                            <p>
                                View assigned customer goals and allergies, maintain your recipe
                                and ingredient library, and assign tailored weekly meal plans.
                            </p>
                            <Link to="/signup" className="role-btn role-btn-white">
                                Join as Nutritionist →
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ SECTION */}
            <section className="faq-section" id="about">
                <div className="section-container" id="faqs">
                    <div className="faq-layout">
                        <div className="faq-intro">
                            <span className="section-eyebrow">QUESTIONS &amp; ANSWERS</span>
                            <h2>A little clarity before you begin.</h2>
                            <p className="section-description">
                                Quick answers to help you understand how MealMate connects you
                                with personalized nutrition.
                            </p>
                            <Link to="/signup" className="primary-button">
                                Get Started Free →
                            </Link>
                        </div>

                        <div className="faq-accordion">
                            {faqs.map((faq, index) => {
                                const isOpen = openFaq === index;
                                return (
                                    <div
                                        className={`faq-item ${isOpen ? "open" : ""}`}
                                        key={faq.question}
                                    >
                                        <button
                                            type="button"
                                            className="faq-trigger"
                                            aria-expanded={isOpen}
                                            onClick={() =>
                                                setOpenFaq(isOpen ? -1 : index)
                                            }
                                        >
                                            <span>{faq.question}</span>
                                            <span className="faq-chevron" aria-hidden="true">
                                                {isOpen ? "−" : "+"}
                                            </span>
                                        </button>
                                        {isOpen && (
                                            <div className="faq-answer">
                                                <p>{faq.answer}</p>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="final-cta-wrap">
                <div className="section-container">
                    <div className="cta-section">
                        <div>
                            <span className="cta-eyebrow">Your Goals, Your Meal, Your Way.</span>
                            <h2>Take the first step to eating well.</h2>
                            <p>
                                Let&apos;s get to know you and build a weekly meal plan that fits your life.
                            </p>
                        </div>
                        <Link to="/signup" className="cta-button">
                            Find your plan →
                        </Link>
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="footer">
                <div className="section-container">
                    <div className="footer-content">
                        <div className="footer-brand">
                            <Link to="/" className="footer-logo">
                                <span className="logo-mark logo-mark-light" aria-hidden="true">
                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                                        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                                    </svg>
                                </span>
                                <span>MealMate</span>
                            </Link>
                            <p className="footer-tagline">
                                Personalized plans. Everyday support.
                                <br />
                                A healthier routine, built around you.
                            </p>
                        </div>

                        <div className="footer-column">
                            <h3>Explore</h3>
                            <a href="#home">Home</a>
                            <a href="#features">Features</a>
                            <a href="#how-it-works">How it works</a>
                            <a href="#faqs">FAQs</a>
                        </div>

                        <div className="footer-column">
                            <h3>Your journey</h3>
                            <Link to="/signup">Get started</Link>
                            <Link to="/login">Log in</Link>
                            <Link to="/customer/dashboard">Customer dashboard</Link>
                        </div>
                    </div>

                    <div className="footer-bottom">
                        <p>© 2026 MealMate. All rights reserved.</p>
                        <span>Your Goals, Your Meal, Your Way.</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default Home;
