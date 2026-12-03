import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const loadHomeCollection = async (endpoint, field, signal) => {
  const response = await fetch(endpoint, { signal });
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const data = await response.json();
  if (!Array.isArray(data[field])) {
    throw new Error(`Expected ${field} in the response`);
  }

  return data[field];
};

const ProductGrid = ({ products, error }) => {
  if (error) {
    return <p className="home-empty-state" role="alert">{error}</p>;
  }

  if (products.length === 0) {
    return <p className="home-empty-state">No products to show just yet.</p>;
  }

  return (
    <div className="home-product-grid">
      {products.map((item) => (
        <Link
          className="home-product-card velora-card"
          to={`/productdetails?pid=${item._id}`}
          key={item._id}
        >
          <div className="home-product-image">
            {item.ProductImage ? (
              <img
                src={`/uploads/${item.ProductImage}`}
                alt={item.ProductName}
                loading="lazy"
              />
            ) : (
              <span className="home-image-placeholder" aria-hidden="true">
                <i className="fa-regular fa-image" />
              </span>
            )}
            {item.SalePrice && (
              <span className="home-product-badge">Special price</span>
            )}
          </div>
          <div className="home-product-info">
            <h3>{item.ProductName}</h3>
            {item.ProductDescription && (
              <p>{item.ProductDescription}</p>
            )}
            <div className="home-product-price">
              <strong>₹{item.SalePrice || item.Price}</strong>
              {item.SalePrice && item.Price && item.SalePrice < item.Price && (
                <del>₹{item.Price}</del>
              )}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
};

const HomeSectionHeading = ({ id, eyebrow, title, description, linkTo }) => (
  <div className="home-section-heading">
    <div>
      <p className="home-eyebrow">{eyebrow}</p>
      <h2 id={id}>{title}</h2>
      {description && <p className="home-section-description">{description}</p>}
    </div>
    {linkTo && (
      <Link className="home-text-link" to={linkTo}>
        Explore all <span aria-hidden="true">→</span>
      </Link>
    )}
  </div>
);

export const Hero = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loadErrors, setLoadErrors] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    const collections = [
      {
        endpoint: "http://localhost:9000/api/getcategory",
        field: "categorydata",
        setData: setCategories,
        label: "categories",
      },
      {
        endpoint: "http://localhost:9000/api/getproducts",
        field: "productdata",
        setData: setProducts,
        label: "products",
      },
      {
        endpoint: "http://localhost:9000/api/getcategorybrand",
        field: "branddata",
        setData: setBrands,
        label: "brands",
      },
    ];

    collections.forEach(({ endpoint, field, setData, label }) => {
      loadHomeCollection(endpoint, field, controller.signal)
        .then((records) => setData(records))
        .catch((error) => {
          if (error.name === "AbortError") {
            return;
          }

          console.error(`Unable to load home ${label}:`, error);
          setLoadErrors((current) => ({
            ...current,
            [label]: `We couldn't load ${label} right now. Please try again later.`,
          }));
        });
    });

    return () => controller.abort();
  }, []);

  const latestProducts = [...products]
    .sort((first, second) => String(second._id).localeCompare(String(first._id)))
    .slice(0, 4);

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-hero-copy">
          <p className="home-eyebrow">The Velora edit</p>
          <h1>Elegance in <span>Every Detail</span></h1>
          <p className="home-hero-description">
            Discover thoughtfully chosen styles and beautiful finds, curated
            to make the everyday feel a little more special.
          </p>
          <Link className="velora-button home-hero-button" to="/Shop">
            Shop now <span aria-hidden="true">→</span>
          </Link>
          <p className="home-hero-note">
            <span aria-hidden="true">✦</span> Considered style, made personal
          </p>
        </div>
        <div className="home-hero-visual">
          <img
            src="https://images.unsplash.com/photo-1762605135012-56a59a059e60?auto=format&fit=crop&w=1400&q=85"
            alt="Model wearing a refined ivory blazer"
            fetchPriority="high"
          />
          <div className="home-hero-caption">
            <span>Quiet confidence</span>
            <span>For every day</span>
          </div>
        </div>
        <span className="home-hero-decoration" aria-hidden="true">V.</span>
      </section>

      <section className="home-section home-categories" aria-labelledby="home-categories-title">
        <HomeSectionHeading
          id="home-categories-title"
          eyebrow="Find your feeling"
          title="Featured Categories"
          description="A considered collection for every side of you."
          linkTo="/Shop"
        />
        {loadErrors.categories ? (
          <p className="home-empty-state" role="alert">{loadErrors.categories}</p>
        ) : categories.length === 0 ? (
          <p className="home-empty-state">Categories will appear here as they become available.</p>
        ) : (
          <div className="home-category-grid">
            {categories.slice(0, 6).map((item) => (
              <Link
                className="home-category-card"
                to={`/Shop?catid=${encodeURIComponent(item._id)}`}
                key={item._id}
              >
                <div className="home-category-image">
                  {item.CategoryImage ? (
                    <img
                      src={`/uploads/${item.CategoryImage}`}
                      alt={item.CategoryName}
                      loading="lazy"
                    />
                  ) : (
                    <span className="home-image-placeholder" aria-hidden="true">
                      <i className="fa-solid fa-layer-group" />
                    </span>
                  )}
                  <span className="home-category-arrow" aria-hidden="true">↗</span>
                </div>
                <h3>{item.CategoryName}</h3>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="home-section home-products-section" aria-labelledby="home-trending-title">
        <HomeSectionHeading
          id="home-trending-title"
          eyebrow="Loved by the Velora community"
          title="Trending Products"
          description="Explore pieces from our latest store collection."
          linkTo="/Shop"
        />
        <ProductGrid products={products.slice(0, 4)} error={loadErrors.products} />
      </section>

      <section className="home-promo-banner">
        <div className="home-promo-image">
          <img
            src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1400&q=85"
            alt="A carefully curated rail of timeless fashion"
            loading="lazy"
          />
        </div>
        <div className="home-promo-copy">
          <p className="home-eyebrow">Wear what feels like you</p>
          <h2>Find the pieces you’ll reach for again and again.</h2>
          <p>
            Thoughtful details, easy-to-love silhouettes and a softer approach
            to getting dressed.
          </p>
          <Link className="velora-button velora-button--secondary" to="/Shop">
            Discover the collection <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <section className="home-section home-new-arrivals" aria-labelledby="home-arrivals-title">
        <HomeSectionHeading
          id="home-arrivals-title"
          eyebrow="Just found its way to Velora"
          title="New Arrivals"
          description="The most recently added pieces from our store."
          linkTo="/Shop"
        />
        <ProductGrid products={latestProducts} error={loadErrors.products} />
      </section>

      <section className="home-section home-brands" aria-labelledby="home-brands-title">
        <HomeSectionHeading
          id="home-brands-title"
          eyebrow="Names to know"
          title="Featured Brands"
          description="Discover the labels available in our collection."
        />
        {loadErrors.brands ? (
          <p className="home-empty-state" role="alert">{loadErrors.brands}</p>
        ) : brands.length === 0 ? (
          <p className="home-empty-state">Brands will appear here as they become available.</p>
        ) : (
          <div className="home-brand-grid">
            {brands.slice(0, 6).map((brand) => (
              <article className="home-brand-card" key={brand._id}>
                {brand.BrandImage ? (
                  <img
                    src={`/uploads/${brand.BrandImage}`}
                    alt=""
                    loading="lazy"
                  />
                ) : (
                  <span className="home-brand-monogram" aria-hidden="true">
                    {brand.BrandName?.slice(0, 1)}
                  </span>
                )}
                <h3>{brand.BrandName}</h3>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="home-values" aria-labelledby="home-values-title">
        <div className="home-values-heading">
          <p className="home-eyebrow">The Velora promise</p>
          <h2 id="home-values-title">A little more thought in every choice.</h2>
        </div>
        <div className="home-value-grid">
          <article className="home-value-card">
            <span aria-hidden="true"><i className="fa-regular fa-gem" /></span>
            <h3>Considered finds</h3>
            <p>Discover a collection chosen for its character, detail and lasting appeal.</p>
          </article>
          <article className="home-value-card">
            <span aria-hidden="true"><i className="fa-solid fa-heart" /></span>
            <h3>Style that feels like you</h3>
            <p>Find pieces that fit naturally into your own everyday expression.</p>
          </article>
          <article className="home-value-card">
            <span aria-hidden="true"><i className="fa-regular fa-face-smile" /></span>
            <h3>Here to help</h3>
            <p>Our contact page makes it easy to get in touch whenever you need us.</p>
          </article>
        </div>
      </section>

      <section className="home-newsletter">
        <div className="home-newsletter-content">
          <p className="home-eyebrow">A note from Velora</p>
          <h2>Make room for a little more elegance.</h2>
          <p>
            Meet new finds, explore thoughtful details and discover the pieces
            that make a wardrobe your own.
          </p>
          <Link className="velora-button" to="/Shop">
            Explore the edit <span aria-hidden="true">→</span>
          </Link>
        </div>
        <span className="home-newsletter-mark" aria-hidden="true">V.</span>
      </section>
    </main>
  );
};

export default Hero;
