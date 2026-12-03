import React, { useState, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "./context";

const formatPrice = (price) => `₹${Number(price || 0).toLocaleString("en-IN")}`;

export const Wishlist = () => {
    const { uid } = useContext(UserContext);
    const navigate = useNavigate();

    const [wishlist, setWishlist] = useState([]);
    const [productIds, setProductIds] = useState({});
    const [pendingCartId, setPendingCartId] = useState("");
    const [actionFeedback, setActionFeedback] = useState("");

    useEffect(() => {
        console.log("Wishlist UID:", uid);

        if (!uid) {
            setWishlist([]);
            return;
        }

        fetch(`http://localhost:9000/api/getwishlist/${uid}`)
            .then(res => res.json())
            .then(data => {
                console.log("Wishlist API Response:", data);

                if (data.statuscode === 1) {
                    setWishlist(data.wishlistdata);
                }
            })
            .catch(error => {
                console.log("Wishlist Error:", error);
            });
    }, [uid]);

    useEffect(() => {
        if (wishlist.length === 0) {
            setProductIds({});
            return undefined;
        }

        let isCurrent = true;
        const resolveProductIds = async () => {
            try {
                const response = await fetch("http://localhost:9000/api/getproducts");
                if (!response.ok) {
                    throw new Error(`Request failed with status ${response.status}`);
                }

                const data = await response.json();
                if (!Array.isArray(data.productdata)) {
                    throw new Error("Expected productdata in the response");
                }

                const resolvedIds = {};
                wishlist.forEach((wishlistItem) => {
                    const normalizedName = String(wishlistItem.ProductName || "").trim().toLowerCase();
                    const imageName = String(wishlistItem.ProductImage || "");
                    const matches = data.productdata.filter((product) =>
                        String(product.ProductName || "").trim().toLowerCase() === normalizedName &&
                        String(product.ProductImage || "") === imageName
                    );

                    if (matches.length === 1) {
                        resolvedIds[wishlistItem._id] = matches[0]._id;
                    }
                });

                if (isCurrent) {
                    setProductIds(resolvedIds);
                }
            } catch (error) {
                console.error("Wishlist product link lookup error:", error);
                if (isCurrent) {
                    setProductIds({});
                }
            }
        };

        resolveProductIds();
        return () => {
            isCurrent = false;
        };
    }, [wishlist]);

    const clearWishlist = () => {
        fetch(`http://localhost:9000/api/clearwishlist/${uid}`, {
            method: "DELETE"
        })
            .then(res => res.json())
            .then(data => {
                if (data.statuscode === 1) {
                    setWishlist([]);
                    alert("Wishlist cleared successfully!");
                }
            });
    };

    const removeFromWishlist = (item) => {
        fetch(`http://localhost:9000/api/removewishlist/${item._id}`, {
            method: "DELETE"
        })
            .then(res => res.json())
            .then(data => {
                if (data.statuscode === 1) {
                    setWishlist(wishlist.filter(product => product._id !== item._id));
                }
            });
    };

    const addToCart = async (item) => {
        setPendingCartId(item._id);
        setActionFeedback("");

        try {
            const response = await fetch("http://localhost:9000/api/addcart", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ProductImage: item.ProductImage,
                    ProductName: item.ProductName,
                    Quantity: 1,
                    Price: item.Price,
                    Total: Number(item.Price),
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
        } catch (error) {
            console.error("Unable to add wishlist item to cart:", error);
            setActionFeedback("We couldn't add this item to your cart. Please try again.");
        } finally {
            setPendingCartId("");
        }
    };

    return (
        <main className="velora-wishlist-page">
            <section className="velora-wishlist-banner" aria-labelledby="wishlist-page-title">
                <div className="velora-wishlist-banner-copy">
                    <p className="velora-wishlist-eyebrow">THE PIECES YOU LOVE</p>
                    <h1 id="wishlist-page-title">My Wishlist</h1>
                    <p>A personal edit of thoughtful finds, saved for the moments that feel just right.</p>
                    <span className="velora-wishlist-count">
                        <i className="fa-regular fa-heart" aria-hidden="true" />
                        {wishlist.length} {wishlist.length === 1 ? "saved piece" : "saved pieces"}
                    </span>
                </div>
                <div className="velora-wishlist-banner-image" aria-hidden="true">
                    <img
                        src="https://images.unsplash.com/photo-1777462985111-9da64fb2e6e6?auto=format&fit=crop&w=1200&q=85"
                        alt=""
                    />
                </div>
                <span className="velora-wishlist-banner-ornament" aria-hidden="true">V.</span>
            </section>

            <div className="velora-wishlist-content">
                {wishlist.length > 0 ? (
                    <>
                        <div className="velora-wishlist-heading">
                            <div>
                                <p className="velora-wishlist-eyebrow">SAVED FOR LATER</p>
                                <h2>Your considered collection</h2>
                            </div>
                            <button
                                className="velora-wishlist-clear"
                                type="button"
                                onClick={clearWishlist}
                            >
                                <i className="fa-regular fa-trash-can" aria-hidden="true" />
                                Clear Wishlist
                            </button>
                        </div>

                        <div className="velora-wishlist-grid">
                            {wishlist.map((item) => (
                                <article className="velora-wishlist-card" key={item._id}>
                                    <div className="velora-wishlist-image">
                                        {item.ProductImage ? (
                                            <img
                                                src={`/uploads/${item.ProductImage}`}
                                                alt={item.ProductName}
                                                loading="lazy"
                                            />
                                        ) : (
                                            <span aria-hidden="true">
                                                <i className="fa-regular fa-image" />
                                            </span>
                                        )}
                                        <button
                                            className="velora-wishlist-remove-icon"
                                            type="button"
                                            onClick={() => removeFromWishlist(item)}
                                            aria-label={`Remove ${item.ProductName} from Wishlist`}
                                            title="Remove from Wishlist"
                                        >
                                            <i className="fa-solid fa-heart" aria-hidden="true" />
                                        </button>
                                    </div>

                                    <div className="velora-wishlist-card-info">
                                        <p className="velora-wishlist-product-label">VELORA COLLECTION</p>
                                        <h3>{item.ProductName}</h3>
                                        <strong className="velora-wishlist-price">{formatPrice(item.Price)}</strong>
                                        <div className="velora-wishlist-actions">
                                            <button
                                                className="velora-wishlist-cart"
                                                type="button"
                                                onClick={() => addToCart(item)}
                                                disabled={pendingCartId === item._id}
                                            >
                                                <i className="fa-solid fa-bag-shopping" aria-hidden="true" />
                                                {pendingCartId === item._id ? "Adding..." : "Add to Cart"}
                                            </button>
                                            {productIds[item._id] ? (
                                                <Link
                                                    className="velora-wishlist-view"
                                                    to={`/productdetails?pid=${encodeURIComponent(productIds[item._id])}`}
                                                    aria-label={`View ${item.ProductName}`}
                                                >
                                                    <i className="fa-regular fa-eye" aria-hidden="true" />
                                                    View Product
                                                </Link>
                                            ) : (
                                                <span
                                                    className="velora-wishlist-view is-unavailable"
                                                    aria-disabled="true"
                                                    title="Product details are unavailable"
                                                >
                                                    <i className="fa-regular fa-eye" aria-hidden="true" />
                                                    View Product
                                                </span>
                                            )}
                                            <button
                                                className="velora-wishlist-remove"
                                                type="button"
                                                onClick={() => removeFromWishlist(item)}
                                            >
                                                <i className="fa-regular fa-trash-can" aria-hidden="true" />
                                                Remove from Wishlist
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </>
                ) : (
                    <section className="velora-wishlist-empty" aria-labelledby="wishlist-empty-title">
                        <div className="velora-wishlist-empty-icon" aria-hidden="true">
                            <i className="fa-regular fa-heart" />
                        </div>
                        <p className="velora-wishlist-eyebrow">A PLACE FOR YOUR FAVOURITES</p>
                        <h2 id="wishlist-empty-title">Your wishlist is waiting</h2>
                        <p>Save the pieces that speak to you, and come back to them whenever you’re ready.</p>
                        <Link to="/Shop" className="velora-wishlist-shop-link">
                            Continue Shopping <span aria-hidden="true">→</span>
                        </Link>
                    </section>
                )}

                {actionFeedback && (
                    <p className="velora-wishlist-feedback" role="alert">
                        {actionFeedback}
                    </p>
                )}
            </div>
        </main>
    );
};
