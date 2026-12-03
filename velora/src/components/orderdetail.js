import React, { useContext, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { UserContext } from "./context";

const formatPrice = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;

const formatOrderDate = (dateValue) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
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

export const OrderDetails = () => {
    const { uid } = useContext(UserContext);
    const [searchParams] = useSearchParams();
    const orderId = searchParams.get("orderId") || "";
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(Boolean(orderId));
    const [error, setError] = useState("");

    useEffect(() => {
        let isCurrent = true;

        if (!orderId) {
            setOrder(null);
            setLoading(false);
            setError("An order ID is required to view order details.");
            return () => {
                isCurrent = false;
            };
        }

        if (!uid) {
            setOrder(null);
            setLoading(false);
            setError("Sign in to view this order.");
            return () => {
                isCurrent = false;
            };
        }

        setOrder(null);
        setLoading(true);
        setError("");

        fetch(`http://localhost:9000/api/getcheckout/${uid}`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error("We couldn't load this order. Please try again.");
                }
                return response.json();
            })
            .then((data) => {
                if (data.statuscode !== 1 || !Array.isArray(data.checkoutdata)) {
                    throw new Error("We couldn't load this order. Please try again.");
                }

                const matchingOrder = data.checkoutdata.find(
                    (item) => String(item._id) === String(orderId)
                );

                if (!matchingOrder) {
                    throw new Error("We couldn't find an order matching that ID.");
                }

                if (isCurrent) {
                    setOrder(matchingOrder);
                }
            })
            .catch((fetchError) => {
                if (isCurrent) {
                    setError(fetchError.message || "We couldn't load this order. Please try again.");
                }
            })
            .finally(() => {
                if (isCurrent) {
                    setLoading(false);
                }
            });

        return () => {
            isCurrent = false;
        };
    }, [orderId, uid]);

    const renderBackLink = () => (
        <Link to="/myorders" className="velora-order-details-back">
            <i className="fa-solid fa-arrow-left" aria-hidden="true" />
            Back to My Orders
        </Link>
    );

    return (
        <main className="velora-order-details-page">
            <section className="velora-order-details-banner" aria-labelledby="order-details-title">
                <div className="velora-order-details-banner-copy">
                    <p className="velora-order-details-eyebrow">VELORA / YOUR ACCOUNT</p>
                    <h1 id="order-details-title">Order Details</h1>
                    <p>Your order, thoughtfully gathered in one place.</p>
                </div>
                <span className="velora-order-details-banner-icon" aria-hidden="true">
                    <i className="fa-solid fa-box-open" />
                </span>
                <span className="velora-order-details-banner-ornament" aria-hidden="true">V.</span>
            </section>

            <div className="velora-order-details-content">
                {loading ? (
                    <p className="velora-order-details-message" role="status">Loading order details...</p>
                ) : error ? (
                    <section className="velora-order-details-unavailable" role="alert">
                        <span className="velora-order-details-unavailable-icon" aria-hidden="true">
                            <i className="fa-solid fa-box-open" />
                        </span>
                        <h2>Order unavailable</h2>
                        <p>{error}</p>
                        {renderBackLink()}
                    </section>
                ) : order && (
                    <>
                        <section className="velora-order-details-overview" aria-label="Order overview">
                            <div className="velora-order-details-id">
                                <span>ORDER ID</span>
                                <strong>{order._id}</strong>
                            </div>
                            <div className="velora-order-details-date">
                                <span>ORDER DATE</span>
                                <strong>{formatOrderDate(order.OrderDate)}</strong>
                            </div>
                            <div className="velora-order-details-status">
                                <span>ORDER STATUS</span>
                                <strong className={`velora-order-status ${getStatusTone(order.OrderStatus)}`}>
                                    {order.OrderStatus || "Status unavailable"}
                                </strong>
                            </div>
                        </section>

                        <div className="velora-order-details-layout">
                            <div className="velora-order-details-main">
                                <section className="velora-order-details-card" aria-labelledby="ordered-items-title">
                                    <div className="velora-order-details-card-heading">
                                        <div>
                                            <p className="velora-order-details-eyebrow">YOUR SELECTION</p>
                                            <h2 id="ordered-items-title">Ordered Products</h2>
                                        </div>
                                        <span>{Array.isArray(order.Products) ? order.Products.length : 0} items</span>
                                    </div>

                                    {Array.isArray(order.Products) && order.Products.length > 0 ? (
                                        <div className="velora-order-details-products">
                                            {order.Products.map((product, index) => (
                                                <article
                                                    key={product._id || `${product.ProductName}-${index}`}
                                                    className="velora-order-details-product"
                                                >
                                                    <div className="velora-order-details-product-image">
                                                        {product.ProductImage ? (
                                                            <img
                                                                src={`/uploads/${product.ProductImage}`}
                                                                alt={product.ProductName}
                                                            />
                                                        ) : (
                                                            <i className="fa-regular fa-image" aria-hidden="true" />
                                                        )}
                                                    </div>
                                                    <div className="velora-order-details-product-info">
                                                        <h3>{product.ProductName}</h3>
                                                        {product.Quantity != null && (
                                                            <p>Quantity: {product.Quantity}</p>
                                                        )}
                                                        {product.Price != null && (
                                                            <p>{formatPrice(product.Price)} each</p>
                                                        )}
                                                    </div>
                                                    {product.Price != null && product.Quantity != null && (
                                                        <strong className="velora-order-details-product-total">
                                                            {formatPrice(Number(product.Price) * Number(product.Quantity))}
                                                        </strong>
                                                    )}
                                                </article>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="velora-order-details-no-products">No product details are available for this order.</p>
                                    )}
                                </section>

                                <section className="velora-order-details-card" aria-labelledby="customer-information-title">
                                    <div className="velora-order-details-card-heading">
                                        <div>
                                            <p className="velora-order-details-eyebrow">DELIVERY INFORMATION</p>
                                            <h2 id="customer-information-title">Customer Information</h2>
                                        </div>
                                        <i className="fa-regular fa-address-card" aria-hidden="true" />
                                    </div>
                                    <div className="velora-order-details-customer">
                                        <div>
                                            <span>FULL NAME</span>
                                            <strong>{order.FullName || "—"}</strong>
                                        </div>
                                        <div>
                                            <span>EMAIL ADDRESS</span>
                                            <strong>{order.EmailAddress || "—"}</strong>
                                        </div>
                                        <div>
                                            <span>PHONE NUMBER</span>
                                            <strong>{order.PhoneNumber != null ? order.PhoneNumber : "—"}</strong>
                                        </div>
                                        <div>
                                            <span>DELIVERY ADDRESS</span>
                                            <strong>
                                                {[order.Address, order.City, order.State]
                                                    .filter(Boolean)
                                                    .join(", ") || "—"}
                                            </strong>
                                        </div>
                                    </div>
                                </section>
                            </div>

                            <aside className="velora-order-details-summary" aria-labelledby="payment-summary-title">
                                <p className="velora-order-details-eyebrow">ORDER TOTAL</p>
                                <h2 id="payment-summary-title">Payment Summary</h2>
                                <div className="velora-order-details-summary-row">
                                    <span>Subtotal</span>
                                    <strong>{order.Subtotal != null ? formatPrice(order.Subtotal) : "—"}</strong>
                                </div>
                                <div className="velora-order-details-summary-row">
                                    <span>Shipping</span>
                                    <strong>
                                        {order.Shipping == null
                                            ? "—"
                                            : Number(order.Shipping) === 0
                                                ? "Free (₹0)"
                                                : formatPrice(order.Shipping)}
                                    </strong>
                                </div>
                                <div className="velora-order-details-grand-total">
                                    <span>Grand Total</span>
                                    <strong>{order.Total != null ? formatPrice(order.Total) : "—"}</strong>
                                </div>
                                <div className="velora-order-details-summary-note">
                                    <i className="fa-solid fa-lock" aria-hidden="true" />
                                    Your order details are securely stored
                                </div>
                            </aside>
                        </div>

                        {renderBackLink()}
                    </>
                )}
            </div>
        </main>
    );
};
