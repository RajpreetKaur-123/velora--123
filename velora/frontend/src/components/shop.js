import React, { useContext, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { UserContext } from "./context";

const fetchCollection = async (endpoint, field, signal) => {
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

const productPrice = (product) => Number(product.SalePrice || product.Price || 0);

const formatPrice = (price) => new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
}).format(price);

const matchesCategory = (product, category) => {
    const productCategory = String(product.Category || "").trim();
    return productCategory === String(category._id)
        || productCategory.toLowerCase() === String(category.CategoryName || "").trim().toLowerCase();
};

const getDiscountPercent = (product) => {
    const originalPrice = Number(product.Price);
    const salePrice = Number(product.SalePrice);

    if (!originalPrice || !salePrice || salePrice >= originalPrice) {
        return null;
    }

    return Math.round(((originalPrice - salePrice) / originalPrice) * 100);
};

export const Shop = () => {
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [brands, setBrands] = useState([]);
    const [categoryStatus, setCategoryStatus] = useState("loading");
    const [productStatus, setProductStatus] = useState("loading");
    const [brandStatus, setBrandStatus] = useState("loading");
    const [sortBy, setSortBy] = useState("featured");
    const [wishlistFeedback, setWishlistFeedback] = useState(null);
    const { uid } = useContext(UserContext);
    const [searchParams, setSearchParams] = useSearchParams();
    const catid = searchParams.get("catid");

    useEffect(() => {
        const controller = new AbortController();
        const collections = [
            {
                endpoint: "http://localhost:9000/api/getproducts",
                field: "productdata",
                setData: setProducts,
                setStatus: setProductStatus,
                label: "products",
            },
            {
                endpoint: "http://localhost:9000/api/getcategory",
                field: "categorydata",
                setData: setCategories,
                setStatus: setCategoryStatus,
                label: "categories",
            },
            {
                endpoint: "http://localhost:9000/api/getcategorybrand",
                field: "branddata",
                setData: setBrands,
                setStatus: setBrandStatus,
                label: "brands",
            },
        ];

        collections.forEach(({ endpoint, field, setData, setStatus, label }) => {
            fetchCollection(endpoint, field, controller.signal)
                .then((records) => {
                    setData(records);
                    setStatus("ready");
                })
                .catch((error) => {
                    if (error.name === "AbortError") {
                        return;
                    }

                    console.error(`Unable to load Shop ${label}:`, error);
                    if (!controller.signal.aborted) {
                        setStatus("error");
                    }
                });
        });

        return () => controller.abort();
    }, []);

    const selectedCategory = categories.find((category) => category._id === catid);
    const brandNames = useMemo(
        () => new Map(brands.map((brand) => [String(brand._id), brand.BrandName])),
        [brands]
    );

    const filteredProducts = useMemo(() => {
        const matchingProducts = selectedCategory
            ? products.filter((product) => matchesCategory(product, selectedCategory))
            : products;

        return [...matchingProducts].sort((first, second) => {
            if (sortBy === "low") {
                return productPrice(first) - productPrice(second);
            }
            if (sortBy === "high") {
                return productPrice(second) - productPrice(first);
            }
            return 0;
        });
    }, [products, selectedCategory, sortBy]);

    const clearCategoryFilter = () => {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete("catid");
        setSearchParams(nextParams);
    };

    const handleAddToWishlist = async (product) => {
        setWishlistFeedback(null);

        try {
            const response = await fetch("http://localhost:9000/api/wishlist", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ProductImage: product.ProductImage,
                    ProductName: product.ProductName,
                    Price: product.SalePrice || product.Price,
                    uid: uid || "NO ID",
                }),
            });

            if (!response.ok) {
                throw new Error(`Request failed with status ${response.status}`);
            }

            const data = await response.json();
            if (data.statuscode !== 1) {
                throw new Error(data.message || "The product could not be added to your wishlist.");
            }

            setWishlistFeedback({
                type: "success",
                message: `${product.ProductName} was added to your wishlist.`,
            });
        } catch (error) {
            console.error("Unable to add Shop product to wishlist:", error);
            setWishlistFeedback({
                type: "error",
                message: "We couldn't update your wishlist. Please try again.",
            });
        }
    };

    return (
        <main className="velora-shop-page">
            <section className="velora-shop-banner">
                <div className="velora-shop-banner-copy">
                    <p className="velora-shop-eyebrow">The Velora collection</p>
                    <h1>Find your <em>forever</em> pieces.</h1>
                    <p className="velora-shop-banner-description">
                        Thoughtful details, timeless silhouettes and beautiful
                        finds for every version of your day.
                    </p>
                    <a className="velora-shop-banner-link" href="#shop-products">
                        Explore the edit <span aria-hidden="true">↓</span>
                    </a>
                </div>
                <div className="velora-shop-banner-image">
                    <img
                        src="https://images.unsplash.com/photo-1654254124804-ff11a2db81ed?auto=format&fit=crop&w=1400&q=85"
                        alt="A curated rail of timeless fashion pieces"
                    />
                </div>
                <span className="velora-shop-banner-mark" aria-hidden="true">V.</span>
            </section>

            <div className="velora-shop-main" id="shop-products">
                <aside className="velora-shop-filters" aria-label="Filter products">
                    <div className="velora-shop-filter-heading">
                        <div>
                            <p className="velora-shop-eyebrow">Your edit</p>
                            <h2>Categories</h2>
                        </div>
                        {catid && (
                            <button
                                className="velora-shop-clear"
                                type="button"
                                onClick={clearCategoryFilter}
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    {categoryStatus === "loading" ? (
                        <p className="velora-shop-filter-state" role="status">Loading categories…</p>
                    ) : categoryStatus === "error" ? (
                        <p className="velora-shop-filter-state" role="alert">
                            Categories couldn't be loaded.
                        </p>
                    ) : categories.length === 0 ? (
                        <p className="velora-shop-filter-state">No categories are available yet.</p>
                    ) : (
                        <div className="velora-shop-category-list">
                            {categories.map((category) => (
                                <label className="velora-shop-category-option" key={category._id}>
                                    <input
                                        type="checkbox"
                                        checked={catid === category._id}
                                        onChange={(event) => {
                                            const nextParams = new URLSearchParams(searchParams);
                                            if (event.target.checked) {
                                                nextParams.set("catid", category._id);
                                            } else {
                                                nextParams.delete("catid");
                                            }
                                            setSearchParams(nextParams);
                                        }}
                                    />
                                    <span>{category.CategoryName}</span>
                                    <span className="velora-shop-category-count">
                                        {products.filter((product) => matchesCategory(product, category)).length}
                                    </span>
                                </label>
                            ))}
                        </div>
                    )}
                    <div className="velora-shop-filter-note">
                        <i className="fa-regular fa-heart" aria-hidden="true" />
                        <span>Save the pieces you love with the wishlist heart.</span>
                    </div>
                </aside>

                <section className="velora-shop-results" aria-labelledby="velora-shop-title">
                    <div className="velora-shop-results-heading">
                        <div>
                            <p className="velora-shop-eyebrow">
                                {selectedCategory ? "A little something for you" : "Curated with care"}
                            </p>
                            <h2 id="velora-shop-title">
                                {selectedCategory ? selectedCategory.CategoryName : "Shop the collection"}
                            </h2>
                            <p className="velora-shop-results-description">
                                {selectedCategory
                                    ? `Explore our ${selectedCategory.CategoryName.toLowerCase()} edit.`
                                    : "Discover the pieces that make everyday dressing feel special."}
                            </p>
                        </div>
                        <label className="velora-shop-sort">
                            <span>Sort by</span>
                            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                                <option value="featured">Featured</option>
                                <option value="low">Price: Low to High</option>
                                <option value="high">Price: High to Low</option>
                            </select>
                        </label>
                    </div>

                    <div className="velora-shop-product-meta">
                        <span>
                            {productStatus === "loading"
                                ? "Loading pieces…"
                                : `${filteredProducts.length} ${filteredProducts.length === 1 ? "piece" : "pieces"}`}
                        </span>
                        {selectedCategory && (
                            <span className="velora-shop-active-filter">
                                {selectedCategory.CategoryName}
                                <button
                                    type="button"
                                    aria-label={`Remove ${selectedCategory.CategoryName} filter`}
                                    onClick={clearCategoryFilter}
                                >
                                    ×
                                </button>
                            </span>
                        )}
                    </div>

                    {wishlistFeedback && (
                        <p
                            className={`velora-shop-feedback is-${wishlistFeedback.type}`}
                            role={wishlistFeedback.type === "error" ? "alert" : "status"}
                        >
                            {wishlistFeedback.message}
                        </p>
                    )}

                    {productStatus === "loading" ? (
                        <p className="velora-shop-empty" role="status">Gathering your edit…</p>
                    ) : productStatus === "error" ? (
                        <p className="velora-shop-empty" role="alert">
                            We couldn't load the collection right now. Please try again later.
                        </p>
                    ) : filteredProducts.length === 0 ? (
                        <div className="velora-shop-empty">
                            <span className="velora-shop-empty-icon" aria-hidden="true">
                                <i className="fa-solid fa-shirt" />
                            </span>
                            <h3>{selectedCategory ? "Nothing in this edit just yet" : "The collection is on its way"}</h3>
                            <p>
                                {selectedCategory
                                    ? "Try another category to discover more pieces."
                                    : "Please check back soon for new Velora finds."}
                            </p>
                            {selectedCategory && (
                                <button
                                    className="velora-button velora-button--secondary"
                                    type="button"
                                    onClick={clearCategoryFilter}
                                >
                                    View all pieces
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="velora-shop-product-grid">
                            {filteredProducts.map((product) => {
                                const discount = getDiscountPercent(product);
                                const brandName = brandNames.get(String(product.Categorybrand))
                                    || brands.find((brand) => brand.BrandName === product.Categorybrand)?.BrandName
                                    || (brandStatus === "loading"
                                        ? "Loading brand…"
                                        : brandStatus === "error"
                                            ? "Brand data unavailable"
                                            : "Brand not specified");

                                return (
                                    <article className="velora-shop-product-card" key={product._id}>
                                        <div className="velora-shop-product-image">
                                            <Link
                                                to={`/productdetails?pid=${product._id}`}
                                                aria-label={`View ${product.ProductName}`}
                                            >
                                                {product.ProductImage ? (
                                                    <img
                                                        src={`/uploads/${product.ProductImage}`}
                                                        alt={product.ProductName}
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <span className="velora-shop-image-placeholder" aria-hidden="true">
                                                        <i className="fa-regular fa-image" />
                                                    </span>
                                                )}
                                            </Link>
                                            {discount !== null && (
                                                <span className="velora-shop-discount">{discount}% off</span>
                                            )}
                                            <button
                                                className="velora-shop-wishlist"
                                                type="button"
                                                aria-label={`Add ${product.ProductName} to wishlist`}
                                                onClick={() => handleAddToWishlist(product)}
                                            >
                                                <i className="fa-regular fa-heart" aria-hidden="true" />
                                            </button>
                                        </div>
                                        <div className="velora-shop-product-details">
                                            <p className="velora-shop-brand">
                                                {brandName || "Brand not specified"}
                                            </p>
                                            <h3>{product.ProductName}</h3>
                                            <div className="velora-shop-price-row">
                                                <strong>₹{formatPrice(productPrice(product))}</strong>
                                                {discount !== null && (
                                                    <del>₹{formatPrice(Number(product.Price))}</del>
                                                )}
                                            </div>
                                            <Link
                                                className="velora-button velora-shop-view-details"
                                                to={`/productdetails?pid=${product._id}`}
                                            >
                                                View details <span aria-hidden="true">→</span>
                                            </Link>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
};
