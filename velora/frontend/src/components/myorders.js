import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "./context";

const formatPrice = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;

const formatOrderDate = (dateValue) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

const getStatusTone = (status) => {
    const normalizedStatus = String(status || "").trim().toLowerCase();

    if (["placed", "pending"].includes(normalizedStatus)) {
        return "is-placed";
    }
    if (normalizedStatus === "processing") {
        return "is-processing";
    }
    if (["shipped", "out for delivery"].includes(normalizedStatus)) {
        return "is-shipped";
    }
    if (normalizedStatus === "delivered") {
        return "is-delivered";
    }
    if (["cancelled", "canceled", "failed"].includes(normalizedStatus)) {
        return "is-cancelled";
    }

    return "is-default";
};

export const MyOrders = () => {
    const { uid } = useContext(UserContext);
    const [checkout, setCheckout] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!uid) {
            setCheckout([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");

        fetch(`http://localhost:9000/api/getcheckout/${uid}`)
            .then((res) => {
                if (!res.ok) {
                    throw new Error("Unable to load your orders.");
                }
                return res.json();
            })
            .then((data) => {
                setCheckout(
                    data.statuscode === 1
                        ? data.checkoutdata.filter(
                            (order) => order.Products && order.Products.length > 0
                        )
                        : []
                );
            })
            .catch((fetchError) => {
                console.error("Checkout Error:", fetchError);
                setError("We couldn't load your orders. Please try again later.");
            })
            .finally(() => setLoading(false));
    }, [uid]);

    return (
        <main className="velora-orders-page">
            <section className="velora-orders-banner" aria-labelledby="orders-page-title">
                <div className="velora-orders-banner-copy">
                    <p className="velora-orders-eyebrow">VELORA / YOUR ACCOUNT</p>
                    <h1 id="orders-page-title">My Orders</h1>
                    <p>Track and manage your recent purchases.</p>
                </div>
                <div className="velora-orders-banner-icon" aria-hidden="true">
                    <i className="fa-solid fa-box-open" />
                </div>
                <span className="velora-orders-banner-ornament" aria-hidden="true">V.</span>
            </section>

            <section className="velora-orders-content" aria-labelledby="orders-history-title">
                <div className="velora-orders-heading">
                    <div>
                        <p className="velora-orders-eyebrow">A LITTLE HISTORY</p>
                        <h2 id="orders-history-title">Your recent purchases</h2>
                    </div>
                    {!loading && !error && checkout.length > 0 && (
                        <span className="velora-orders-count">
                            {checkout.length} {checkout.length === 1 ? "order" : "orders"}
                        </span>
                    )}
                </div>

                {loading ? (
                    <p className="velora-orders-message" role="status">Loading your orders...</p>
                ) : error ? (
                    <p className="velora-orders-message is-error" role="alert">{error}</p>
                ) : checkout.length === 0 ? (
                    <div className="velora-orders-empty">
                        <span className="velora-orders-empty-icon" aria-hidden="true">
                            <i className="fa-solid fa-bag-shopping" />
                        </span>
                        <p className="velora-orders-eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
                        <h3>No orders just yet</h3>
                        <p>Your purchases will find a home here once you place an order.</p>
                        <Link to="/Shop" className="velora-orders-shop-link">
                            Continue Shopping <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                ) : (
                    <div className="velora-orders-list">
                        {checkout.map((order) => (
                            <article key={order._id} className="velora-order-card">
                                <header className="velora-order-card-header">
                                    <div className="velora-order-id">
                                        <span>ORDER ID</span>
                                        <strong>{order._id}</strong>
                                    </div>
                                    <div className="velora-order-status-wrap">
                                        <span>STATUS</span>
                                        <span className={`velora-order-status ${getStatusTone(order.OrderStatus)}`}>
                                            {order.OrderStatus || "Status unavailable"}
                                        </span>
                                    </div>
                                </header>

                                <div className="velora-order-card-body">
                                    <div className="velora-order-products">
                                        {order.Products.map((product, index) => (
                                            <div
                                                key={product._id || `${product.ProductName}-${index}`}
                                                className="velora-order-product"
                                            >
                                                <div className="velora-order-product-image">
                                                    {product.ProductImage ? (
                                                        <img
                                                            src={`/uploads/${product.ProductImage}`}
                                                            alt={product.ProductName}
                                                            loading="lazy"
                                                        />
                                                    ) : (
                                                        <i className="fa-regular fa-image" aria-hidden="true" />
                                                    )}
                                                </div>
                                                <div className="velora-order-product-info">
                                                    <h3>{product.ProductName}</h3>
                                                    {product.Quantity != null && (
                                                        <p>Quantity: {product.Quantity}</p>
                                                    )}
                                                    {product.Price != null && (
                                                        <p>{formatPrice(product.Price)} each</p>
                                                    )}
                                                </div>
                                                {product.Price != null && product.Quantity != null && (
                                                    <strong className="velora-order-product-total">
                                                        {formatPrice(Number(product.Price) * Number(product.Quantity))}
                                                    </strong>
                                                )}
                                            </div>
                                        ))}
                                    </div>

                                    <aside className="velora-order-summary" aria-label="Order summary">
                                        <div className="velora-order-date">
                                            <span>ORDER DATE</span>
                                            <strong>{formatOrderDate(order.OrderDate)}</strong>
                                        </div>
                                        <div className="velora-order-total">
                                            <span>TOTAL AMOUNT</span>
                                            <strong>
                                                {order.Total != null ? formatPrice(order.Total) : "—"}
                                            </strong>
                                        </div>
                                        <Link
                                            to={`/orderdetail?orderId=${encodeURIComponent(order._id)}`}
                                            className="velora-order-view-details"
                                        >
                                            View Details <span aria-hidden="true">→</span>
                                        </Link>
                                    </aside>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
};
