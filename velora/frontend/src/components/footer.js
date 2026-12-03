import React from "react";
import { Link } from "react-router-dom";

export const Footer = () => {
  return (
    <footer className="velora-site-footer">
      <div className="velora-footer-inner">
        <div className="velora-footer-brand">
          <Link className="velora-brand" to="/" aria-label="Velora home">
            <span className="velora-brand-mark" aria-hidden="true">V.</span>
            <span className="velora-brand-copy">
              <span className="velora-brand-name">VELORA</span>
              <span className="velora-brand-tagline">Considered style, made personal</span>
            </span>
          </Link>
          <p className="velora-footer-description">
            Thoughtful pieces for a wardrobe that feels unmistakably yours.
            Discover timeless style, chosen with care.
          </p>
        </div>

        <div className="velora-footer-column">
          <h2>Explore</h2>
          <nav className="velora-footer-links" aria-label="Explore">
            <Link to="/Shop">Shop all</Link>
            <Link to="/about">About Velora</Link>
            <Link to="/wishlist">Your wishlist</Link>
            <Link to="/cart">Shopping bag</Link>
          </nav>
        </div>

        <div className="velora-footer-column">
          <h2>Need a hand?</h2>
          <nav className="velora-footer-links" aria-label="Customer care">
            <Link to="/Contact">Contact us</Link>
            <Link to="/myorders">My orders</Link>
            <Link to="/login">Your account</Link>
          </nav>
        </div>
      </div>

      <div className="velora-footer-bottom">
        <p>© {new Date().getFullYear()} Velora. All rights reserved.</p>
        <p>Made for your everyday elegance.</p>
      </div>
    </footer>
  );
};

export default Footer;
