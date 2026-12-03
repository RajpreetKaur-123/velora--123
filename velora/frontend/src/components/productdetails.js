import React, { useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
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

const priceFor = (item) => Number(item.SalePrice || item.Price || 0);

const formatPrice = (price) => new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
}).format(price);

const normalized = (value) => String(value || "").trim().toLowerCase();

const RelatedProductCard = ({ item, brandName }) => {
    const originalPrice = Number(item.Price);
    const salePrice = Number(item.SalePrice);
    const hasDiscount = originalPrice > 0 && salePrice > 0 && salePrice < originalPrice;

    return (
        <article className="velora-related-card velora-card">
            <Link
                className="velora-related-image"
                to={`/productdetails?pid=${item._id}`}
                aria-label={`View ${item.ProductName}`}
            >
                {item.ProductImage ? (
                    <img src={`/uploads/${item.ProductImage}`} alt={item.ProductName} loading="lazy" />
                ) : (
                    <span className="velora-product-image-placeholder" aria-hidden="true">
                        <i className="fa-regular fa-image" />
                    </span>
                )}
            </Link>
            <div className="velora-related-info">
                {brandName && <p>{brandName}</p>}
                <h3>{item.ProductName}</h3>
                <div className="velora-related-price">
                    <strong>₹{formatPrice(priceFor(item))}</strong>
                    {hasDiscount && <del>₹{formatPrice(originalPrice)}</del>}
                </div>
                <Link className="velora-related-link" to={`/productdetails?pid=${item._id}`}>
                    View details <span aria-hidden="true">→</span>
                </Link>
            </div>
        </article>
    );
};

export const ProductDetails = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const id = searchParams.get("pid");
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [cartPending, setCartPending] = useState(false);
    const [wishlistPending, setWishlistPending] = useState(false);
    const [actionFeedback, setActionFeedback] = useState(null);
    const [catalog, setCatalog] = useState({ products: [], categories: [], brands: [] });
    const [relatedStatus, setRelatedStatus] = useState("loading");
    const { uid } = useContext(UserContext);

    useEffect(() => {
        const controller = new AbortController();

        const loadProduct = async () => {
            setLoading(true);
            setError("");
            setProduct(null);
            setQuantity(1);

            if (!id) {
                setError("Product not found.");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(
                    `http://localhost:9000/api/getproductbyid/${id}`,
                    { signal: controller.signal }
                );
                if (!response.ok) {
                    throw new Error("Unable to load this product.");
                }

                const data = await response.json();
                const productData = Array.isArray(data.productdata)
                    ? data.productdata[0]
                    : data.productdata;

                if (data.statuscode !== 1 || !productData) {
                    throw new Error("This product could not be found.");
                }

                setProduct(productData);
            } catch (fetchError) {
                if (fetchError.name !== "AbortError") {
                    setError(fetchError.message || "Unable to load this product.");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        loadProduct();
        return () => controller.abort();
    }, [id]);

    useEffect(() => {
        const controller = new AbortController();

        Promise.all([
            fetchCollection("http://localhost:9000/api/getproducts", "productdata", controller.signal),
            fetchCollection("http://localhost:9000/api/getcategory", "categorydata", controller.signal),
            fetchCollection("http://localhost:9000/api/getcategorybrand", "branddata", controller.signal),
        ])
            .then(([products, categories, brands]) => {
                setCatalog({ products, categories, brands });
                setRelatedStatus("ready");
            })
            .catch((fetchError) => {
                if (fetchError.name === "AbortError") {
                    return;
                }

                console.error("Unable to load related products:", fetchError);
                if (!controller.signal.aborted) {
                    setRelatedStatus("error");
                }
            });

        return () => controller.abort();
    }, []);

    const relatedProducts = useMemo(() => {
        if (!product) {
            return [];
        }

        const category = catalog.categories.find(
            (item) => normalized(item.CategoryName) === normalized(product.Category)
        );
        const brand = catalog.brands.find(
            (item) => normalized(item.BrandName) === normalized(product.Categorybrand)
        );
        const otherProducts = catalog.products.filter((item) => String(item._id) !== String(product._id));
        const sameCategory = category
            ? otherProducts.filter((item) => String(item.Category) === String(category._id))
            : otherProducts.filter((item) => normalized(item.Category) === normalized(product.Category));
        const sameBrand = brand
            ? otherProducts.filter((item) => String(item.Categorybrand) === String(brand._id))
            : otherProducts.filter((item) => normalized(item.Categorybrand) === normalized(product.Categorybrand));

        return (sameCategory.length ? sameCategory : sameBrand.length ? sameBrand : otherProducts).slice(0, 4);
    }, [catalog, product]);

    const stockQuantity = Number(product?.StockQuantity) || 0;
    const salePrice = Number(product?.SalePrice);
    const originalPrice = Number(product?.Price);
    const hasDiscount = originalPrice > 0 && salePrice > 0 && salePrice < originalPrice;
    const currentPrice = priceFor(product || {});
    const discountPercent = hasDiscount
        ? Math.round(((originalPrice - salePrice) / originalPrice) * 100)
        : 0;

    const handleAddToCart = async () => {
        if (!product || stockQuantity < 1) {
            return;
        }

        setCartPending(true);
        setActionFeedback(null);

        try {
            const response = await fetch("http://localhost:9000/api/addcart", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ProductImage: product.ProductImage,
                    ProductName: product.ProductName,
                    Quantity: quantity,
                    Price: currentPrice,
                    Total: currentPrice * quantity,
                    uid: uid || "",
                }),
            });

            if (!response.ok) {
                throw new Error(`Request failed with status ${response.status}`);
            }

            const data = await response.json();
            if (data.statuscode !== 1) {
                throw new Error(data.message || "Unable to add this product to your cart.");
            }

            navigate("/Cart");
        } catch (cartError) {
            console.error("Unable to add product to cart:", cartError);
            setActionFeedback({
                type: "error",
                message: "We couldn't add this item to your cart. Please try again.",
            });
        } finally {
            setCartPending(false);
        }
    };

    const handleAddToWishlist = async () => {
        if (!product) {
            return;
        }

        setWishlistPending(true);
        setActionFeedback(null);

        try {
            const response = await fetch("http://localhost:9000/api/wishlist", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ProductImage: product.ProductImage,
                    ProductName: product.ProductName,
                    Price: currentPrice,
                    uid: uid || "NO ID",
                }),
            });

            if (!response.ok) {
                throw new Error(`Request failed with status ${response.status}`);
            }

            const data = await response.json();
            if (data.statuscode !== 1) {
                throw new Error(data.message || "Unable to add this product to your wishlist.");
            }

            setActionFeedback({
                type: "success",
                message: "This piece has been added to your wishlist.",
            });
        } catch (wishlistError) {
            console.error("Unable to add product to wishlist:", wishlistError);
            setActionFeedback({
                type: "error",
                message: "We couldn't update your wishlist. Please try again.",
            });
        } finally {
            setWishlistPending(false);
        }
    };

    return (
        <main className="velora-product-page">
            <div className="velora-product-container">
                <nav className="velora-product-breadcrumbs" aria-label="Breadcrumb">
                    <Link to="/">Home</Link>
                    <span aria-hidden="true">/</span>
                    <Link to="/Shop">Shop</Link>
                    {product?.Category && (
                        <>
                            <span aria-hidden="true">/</span>
                            <span>{product.Category}</span>
                        </>
                    )}
                    {product?.ProductName && (
                        <>
                            <span aria-hidden="true">/</span>
                            <span aria-current="page">{product.ProductName}</span>
                        </>
                    )}
                </nav>

                {loading ? (
                    <p className="velora-product-state" role="status">Preparing your piece…</p>
                ) : error ? (
                    <p className="velora-product-state is-error" role="alert">{error}</p>
                ) : product && (
                    <>
                        <section className="velora-product-layout" aria-labelledby="velora-product-name">
                            <div className="velora-product-gallery">
                                <div className="velora-product-image">
                                    {product.ProductImage ? (
                                        <img
                                            src={`/uploads/${product.ProductImage}`}
                                            alt={product.ProductName}
                                        />
                                    ) : (
                                        <span className="velora-product-image-placeholder" aria-hidden="true">
                                            <i className="fa-regular fa-image" />
                                        </span>
                                    )}
                                    {hasDiscount && (
                                        <span className="velora-product-discount">{discountPercent}% off</span>
                                    )}
                                    <button
                                        className="velora-product-image-wishlist"
                                        type="button"
                                        aria-label={`Add ${product.ProductName} to wishlist`}
                                        onClick={handleAddToWishlist}
                                        disabled={wishlistPending}
                                    >
                                        <i className="fa-regular fa-heart" aria-hidden="true" />
                                    </button>
                                </div>
                                {product.ProductImage && (
                                    <div className="velora-product-image-caption">
                                        <i className="fa-regular fa-image" aria-hidden="true" />
                                        <span>Thoughtful details, made to be yours</span>
                                    </div>
                                )}
                            </div>

                            <div className="velora-product-info">
                                <p className="velora-product-eyebrow">
                                    {product.Category || "The Velora collection"}
                                </p>
                                <h1 id="velora-product-name">{product.ProductName}</h1>
                                {product.Categorybrand && (
                                    <p className="velora-product-brand">
                                        By <span>{product.Categorybrand}</span>
                                    </p>
                                )}

                                <div className="velora-product-pricing" aria-label="Product price">
                                    <strong>₹{formatPrice(currentPrice)}</strong>
                                    {hasDiscount && (
                                        <>
                                            <del>₹{formatPrice(originalPrice)}</del>
                                            <span className="velora-product-saving">Save {discountPercent}%</span>
                                        </>
                                    )}
                                </div>

                                {product.ProductDescription && (
                                    <p className="velora-product-description">{product.ProductDescription}</p>
                                )}

                                <div className="velora-product-stock">
                                    <span
                                        className={`velora-stock-indicator${stockQuantity < 1 ? " is-out-of-stock" : ""}`}
                                        aria-hidden="true"
                                    />
                                    <span className={stockQuantity > 0 ? "is-in-stock" : "is-out-of-stock"}>
                                        {stockQuantity > 0
                                            ? `In stock · ${stockQuantity} available`
                                            : "Currently out of stock"}
                                    </span>
                                </div>

                                {stockQuantity > 0 && (
                                    <div className="velora-product-quantity">
                                        <span id="product-quantity-label">Quantity</span>
                                        <div className="velora-quantity-control">
                                            <button
                                                type="button"
                                                aria-label="Decrease quantity"
                                                onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                                                disabled={quantity <= 1}
                                            >
                                                −
                                            </button>
                                            <input
                                                type="number"
                                                aria-labelledby="product-quantity-label"
                                                min="1"
                                                max={stockQuantity}
                                                value={quantity}
                                                onChange={(event) => {
                                                    const nextQuantity = Number(event.target.value);
                                                    if (Number.isInteger(nextQuantity) && nextQuantity >= 1) {
                                                        setQuantity(Math.min(nextQuantity, stockQuantity));
                                                    }
                                                }}
                                            />
                                            <button
                                                type="button"
                                                aria-label="Increase quantity"
                                                onClick={() => setQuantity((current) => Math.min(stockQuantity, current + 1))}
                                                disabled={quantity >= stockQuantity}
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div className="velora-product-actions">
                                    <button
                                        className="velora-button velora-product-cart-button"
                                        type="button"
                                        onClick={handleAddToCart}
                                        disabled={stockQuantity < 1 || cartPending}
                                    >
                                        <i className="fa-solid fa-bag-shopping" aria-hidden="true" />
                                        {cartPending ? "Adding…" : "Add to cart"}
                                    </button>
                                    <button
                                        className="velora-button velora-button--secondary velora-product-wishlist-button"
                                        type="button"
                                        onClick={handleAddToWishlist}
                                        disabled={wishlistPending}
                                    >
                                        <i className="fa-regular fa-heart" aria-hidden="true" />
                                        {wishlistPending ? "Saving…" : "Add to wishlist"}
                                    </button>
                                </div>

                                {actionFeedback && (
                                    <p
                                        className={`velora-product-feedback is-${actionFeedback.type}`}
                                        role={actionFeedback.type === "error" ? "alert" : "status"}
                                    >
                                        {actionFeedback.message}
                                    </p>
                                )}
                            </div>
                        </section>

                        <section className="velora-related-section" aria-labelledby="velora-related-title">
                            <div className="velora-related-heading">
                                <div>
                                    <p className="velora-product-eyebrow">Picked for you</p>
                                    <h2 id="velora-related-title">You may also love</h2>
                                </div>
                                <Link to="/Shop" className="velora-related-all">
                                    Visit the collection <span aria-hidden="true">→</span>
                                </Link>
                            </div>

                            {relatedStatus === "loading" ? (
                                <p className="velora-product-state" role="status">Finding a few more favorites…</p>
                            ) : relatedStatus === "error" ? (
                                <p className="velora-product-state is-error" role="alert">
                                    Related pieces couldn't be loaded right now.
                                </p>
                            ) : relatedProducts.length === 0 ? (
                                <p className="velora-product-state">There are no related pieces to show yet.</p>
                            ) : (
                                <div className="velora-related-grid">
                                    {relatedProducts.map((item) => (
                                        <RelatedProductCard
                                            item={item}
                                            brandName={
                                                catalog.brands.find(
                                                    (brand) => String(brand._id) === String(item.Categorybrand)
                                                )?.BrandName
                                            }
                                            key={item._id}
                                        />
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </div>
        </main>
    );
};

export default ProductDetails;
