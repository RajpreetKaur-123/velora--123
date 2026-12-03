
import { useState } from "react";

export const Contact = () => {
    const [FullName, setFullName] = useState("");
    const [EmailAddress, setEmailAddress] = useState("");
    const [Subject, setSubject] = useState("");
    const [Message, setMessage] = useState("");

    const SendMessage = async (e) => {
        e.preventDefault();

        try {
            const result = await fetch(
                "http://localhost:9000/api/veloracontact",
                {
                    method: "POST",
                    headers: {
                        "Content-type": "application/json"
                    },
                    body: JSON.stringify({
                        FullName,
                        EmailAddress,
                        Subject,
                        Message
                    })
                }
            );

            const res = await result.json();

            if (res.statuscode === 1) {
                alert("Message sent successfully!");

                setFullName("");
                setEmailAddress("");
                setSubject("");
                setMessage("");
            } else {
                alert("Message could not be sent!");
            }
        } catch (error) {
            alert("Server connection failed!");
            console.log(error);
        }
    };

    return (
        <main className="contact-page">
            <section className="contact-bannner" aria-labelledby="contact-title">
                <div className="contact-hero-copy">
                    <p>GET IN TOUCH</p>
                    <h1 id="contact-title">Contact Us</h1>
                    <span>
                        We're here to help you with your shopping experience.
                    </span>
                </div>
                <span className="contact-hero-mark" aria-hidden="true">V.</span>
            </section>

            <section className="contact-cards" aria-label="Contact information">
                <article className="contact-card">
                    <span className="contact-card-icon" aria-hidden="true">
                        <i className="fa-regular fa-envelope" />
                    </span>
                    <h2>Email Us</h2>
                    <p>Drop us a note anytime. We’re happy to help.</p>
                    <a className="contact-card-detail" href="mailto:velorasupport@gmail.com">
                        velorasupport@gmail.com
                    </a>
                </article>

                <article className="contact-card">
                    <span className="contact-card-icon" aria-hidden="true">
                        <i className="fa-solid fa-phone" />
                    </span>
                    <h2>Call Us</h2>
                    <p>Our customer support team is here for you.</p>
                    <a className="contact-card-detail" href="tel:+917547366823">
                        +91 7547366823
                    </a>
                    <span className="contact-card-hours">Mon - Sun, 9:00 AM - 9:00 PM</span>
                </article>

                <article className="contact-card">
                    <span className="contact-card-icon" aria-hidden="true">
                        <i className="fa-solid fa-location-dot" />
                    </span>
                    <h2>Our Location</h2>
                    <p>Velora Pvt Ltd.</p>
                    <span className="contact-card-detail">New Delhi, India</span>
                </article>
            </section>

            <div className="contact-content">

                <div className="contact-form">
                    <h2>Send Us a Message</h2>
                    <p>We'd love to hear from you. Fill out the form below.</p>

                    <form onSubmit={SendMessage}>

                        <div className="contact-field">
                            <label htmlFor="contact-full-name">Full Name</label>
                            <input
                                id="contact-full-name"
                                type="text"
                                placeholder="Enter your name"
                                value={FullName}
                                required
                                onChange={(e) => setFullName(e.target.value)}
                            />
                        </div>

                        <div className="contact-field">
                            <label htmlFor="contact-email-address">Email Address</label>
                            <input
                                id="contact-email-address"
                                type="email"
                                placeholder="Enter your email address"
                                value={EmailAddress}
                                required
                                onChange={(e) => setEmailAddress(e.target.value)}
                            />
                        </div>

                        <div className="contact-field">
                            <label htmlFor="contact-subject">Subject</label>
                            <select
                                id="contact-subject"
                                value={Subject}
                                required
                                onChange={(e) => setSubject(e.target.value)}
                            >
                                <option value="" disabled>
                                    Select a Subject
                                </option>
                                <option value="Product Enquiry">
                                    Product Enquiry
                                </option>
                                <option value="Order Support">
                                    Order Support
                                </option>
                                <option value="Return or Refund">
                                    Return or Refund
                                </option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="contact-field contact-field-message">
                            <label htmlFor="contact-message">Message</label>
                            <textarea
                                id="contact-message"
                                placeholder="Write your message here..."
                                rows="4"
                                maxLength="500"
                                value={Message}
                                required
                                onChange={(e) => setMessage(e.target.value)}
                            />
                            <span className="contact-field-hint">Up to 500 characters</span>
                        </div>

                        <button type="submit">Send Message</button>

                    </form>
                </div>

                <div className="contact-side">

                    <div className="contact-note">
                        <h2>Your Style, Our Priority</h2>
                        <p>
                            At Velora, we believe in making fashion
                            accessible to everyone. Shop from multiple
                            trusted sellers and find what speaks to your style.
                        </p>
                        <i>Happy Shopping! ♥</i>
                    </div>

                    <div className="find-us">
                        <h3>Here When You Need Us</h3>
                        <p>Visit or write to Velora Pvt Ltd.</p>
                        <p>New Delhi, India</p>
                        <hr />
                        <p>Business hours</p>
                        <p>Mon - Sun, 9:00 AM - 9:00 PM</p>
                        <p className="contact-whatsapp">
                            WhatsApp support: +91 547843864
                        </p>
                    </div>

                </div>
            </div>

        </main>
    );
};
