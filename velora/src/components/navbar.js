
import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";

export const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="velora-site-header">
      <div className="velora-announcement">
        <p>Free shipping on orders over ₹999</p>
        <span aria-hidden="true">·</span>
        <p>Easy returns within 7 days</p>
        <span aria-hidden="true">·</span>
        <Link to="/Shop" onClick={closeMenu}>
          Explore the collection <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="velora-header-inner">
        <Link className="velora-brand" to="/" aria-label="Velora home" onClick={closeMenu}>
          <span className="velora-brand-mark" aria-hidden="true">V.</span>
          <span className="velora-brand-copy">
            <span className="velora-brand-name">VELORA</span>
            <span className="velora-brand-tagline">Considered style, made personal</span>
          </span>
        </Link>

        <button
          className="velora-menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="velora-navigation-content"
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
        >
          <span />
          <span />
          <span />
        </button>

        <div
          className={`velora-navigation-content${menuOpen ? " is-open" : ""}`}
          id="velora-navigation-content"
        >
          <nav className="velora-nav-links" aria-label="Main navigation">
            <NavLink className={({ isActive }) => `velora-nav-link${isActive ? " is-active" : ""}`} to="/" end onClick={closeMenu}>
              Home
            </NavLink>
            <NavLink className={({ isActive }) => `velora-nav-link${isActive ? " is-active" : ""}`} to="/Shop" onClick={closeMenu}>
              Shop
            </NavLink>
            <NavLink className={({ isActive }) => `velora-nav-link${isActive ? " is-active" : ""}`} to="/Contact" onClick={closeMenu}>
              Contact
            </NavLink>
            <NavLink className={({ isActive }) => `velora-nav-link${isActive ? " is-active" : ""}`} to="/about" onClick={closeMenu}>
              About
            </NavLink>
            <NavLink className={({ isActive }) => `velora-nav-link${isActive ? " is-active" : ""}`} to="/myorders" onClick={closeMenu}>
              My Orders
            </NavLink>
          </nav>

          <div className="velora-nav-actions">
            <label className="velora-search">
              <span className="sr-only">Search products</span>
              <input type="search" placeholder="Search the collection" />
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            </label>
            <Link className="velora-icon-link" to="/wishlist" aria-label="Wishlist" onClick={closeMenu}>
              <i className="fa-regular fa-heart" aria-hidden="true" />
            </Link>
            <Link className="velora-icon-link" to="/cart" aria-label="Shopping bag" onClick={closeMenu}>
              <i className="fa-solid fa-bag-shopping" aria-hidden="true" />
            </Link>
            <Link className="velora-button velora-account-link" to="/login" onClick={closeMenu}>
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
