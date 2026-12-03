import React from "react";
import { Link } from "react-router-dom";

const features = [
    {
        icon: "fa-gem",
        title: "Quality Products",
        description: "Thoughtfully selected pieces made to feel as good as they look."
    },
    {
        icon: "fa-tag",
        title: "Affordable Fashion",
        description: "Considered style at approachable prices, for every kind of day."
    },
    {
        icon: "fa-bag-shopping",
        title: "Easy Shopping Experience",
        description: "A welcoming, convenient place to discover and shop your favourites."
    },
    {
        icon: "fa-heart",
        title: "Customer Satisfaction",
        description: "Helpful service and a little extra care at every step of your journey."
    }
];

const values = [
    {
        number: "01",
        title: "Style",
        description: "Personal expression, always."
    },
    {
        number: "02",
        title: "Trust",
        description: "A shopping experience you can feel good about."
    },
    {
        number: "03",
        title: "Quality",
        description: "The details make all the difference."
    },
    {
        number: "04",
        title: "Convenience",
        description: "Your next favourite, just a few clicks away."
    }
];

export const About = () => (
    <main className="velora-about-page">
        <section className="velora-about-hero" aria-labelledby="about-title">
            <div className="velora-about-hero-copy">
                <p className="velora-about-eyebrow">THE VELORA POINT OF VIEW</p>
                <h1 id="about-title">About <span>Velora</span></h1>
                <p className="velora-about-hero-subtitle">Where Style Meets Elegance.</p>
                <p className="velora-about-hero-description">
                    A thoughtful destination for discovering fashion that feels like you.
                </p>
                <Link to="/Shop" className="velora-about-primary-link">
                    Shop Now <span aria-hidden="true">→</span>
                </Link>
            </div>
            <div className="velora-about-hero-visual">
                <img
                    src="https://images.unsplash.com/photo-1586165057601-f463c432d2fd?auto=format&fit=crop&w=1200&q=85"
                    alt="Model wearing a refined ivory outfit"
                    fetchPriority="high"
                />
                <span className="velora-about-hero-caption">
                    <i className="fa-solid fa-sparkles" aria-hidden="true" />
                    Considered style, made personal
                </span>
            </div>
            <span className="velora-about-hero-mark" aria-hidden="true">V.</span>
        </section>

        <section className="velora-about-story" aria-labelledby="about-story-title">
            <div className="velora-about-story-visual">
                <img
                    src="https://images.unsplash.com/photo-1637110276019-df15ad496674?auto=format&fit=crop&w=1200&q=85"
                    alt="A fashion look chosen for a considered wardrobe"
                    loading="lazy"
                />
                <span>THE ART OF THE EVERYDAY</span>
            </div>
            <div className="velora-about-story-copy">
                <p className="velora-about-eyebrow">A NOTE FROM VELORA</p>
                <h2 id="about-story-title">Our Story</h2>
                <p>
                    Velora is a modern fashion destination built around the joy of finding
                    something that feels just right. We bring stylish fashion products
                    together in one convenient place, making it easier to explore new
                    favourites and pieces for everyday life.
                </p>
                <p>
                    We believe getting dressed can be both effortless and personal.
                    That is why we make room for a considered mix of looks, details and
                    ideas—so you can discover your own way to wear them.
                </p>
                <Link to="/Shop" className="velora-about-text-link">
                    Explore the collection <span aria-hidden="true">→</span>
                </Link>
            </div>
        </section>

        <section className="velora-about-mission" aria-labelledby="about-mission-title">
            <div className="velora-about-mission-inner">
                <span className="velora-about-mission-icon" aria-hidden="true">
                    <i className="fa-regular fa-sun" />
                </span>
                <div>
                    <p className="velora-about-eyebrow">WHAT GUIDES US</p>
                    <h2 id="about-mission-title">Our Mission</h2>
                    <p>
                        Our mission is to make fashion accessible, convenient and enjoyable
                        for every customer. From discovering a new look to finding the
                        finishing touch, we want every part of shopping with Velora to feel
                        simple, inspiring and distinctly your own.
                    </p>
                </div>
            </div>
        </section>

        <section className="velora-about-features" aria-labelledby="about-features-title">
            <div className="velora-about-section-heading">
                <p className="velora-about-eyebrow">THE VELORA DIFFERENCE</p>
                <h2 id="about-features-title">Why Choose Velora?</h2>
                <p>Thoughtful details make for a more enjoyable way to shop.</p>
            </div>
            <div className="velora-about-feature-grid">
                {features.map((feature) => (
                    <article className="velora-about-feature-card" key={feature.title}>
                        <span className="velora-about-feature-icon" aria-hidden="true">
                            <i className={`fa-solid ${feature.icon}`} />
                        </span>
                        <h3>{feature.title}</h3>
                        <p>{feature.description}</p>
                    </article>
                ))}
            </div>
        </section>

        <section className="velora-about-values" aria-labelledby="about-values-title">
            <div className="velora-about-values-heading">
                <p className="velora-about-eyebrow">MORE THAN WHAT YOU WEAR</p>
                <h2 id="about-values-title">Our Values</h2>
                <p>The principles behind every Velora experience.</p>
            </div>
            <div className="velora-about-values-grid">
                {values.map((value) => (
                    <article className="velora-about-value" key={value.title}>
                        <span>{value.number}</span>
                        <h3>{value.title}</h3>
                        <p>{value.description}</p>
                    </article>
                ))}
            </div>
        </section>

        <section className="velora-about-cta" aria-labelledby="about-cta-title">
            <p className="velora-about-eyebrow">YOUR NEXT FAVOURITE AWAITS</p>
            <h2 id="about-cta-title">Discover Your Style with Velora</h2>
            <p>Explore the pieces that make everyday dressing feel a little more special.</p>
            <Link to="/Shop" className="velora-about-primary-link">
                Shop Now <span aria-hidden="true">→</span>
            </Link>
        </section>
    </main>
);

export default About;
