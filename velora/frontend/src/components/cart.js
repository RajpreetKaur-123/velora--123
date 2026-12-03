import React, { useContext, useEffect, useState } from "react";
import { UserContext } from "./context";
import { Link } from "react-router-dom";

const formatPrice = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN")}`;

export const Cart = () => {
    const [cart, setcart] = useState([]);
    const { uid } = useContext(UserContext);

    useEffect(() => {
        fetch(`http://localhost:9000/api/getcart?uid=${encodeURIComponent(uid || "")}`)
            .then(res => res.json())
            .then(data => {
                setcart(data.cartdata || []);
            });
    }, [uid]);

    const updateQuantity = (item, quantity) => {
        if (quantity < 1) {
            return;
        }

        fetch(`http://localhost:9000/api/updatecart/${item._id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                Quantity: quantity,
                Price: item.Price
            })
        })
            .then(res => res.json())
            .then(data => {
                if (data.statuscode === 1) {
                    setcart(products => products.map(product =>
                        product._id === item._id
                            ? {
                                ...product,
                                Quantity: quantity,
                                Total: quantity * item.Price
                            }
                            : product
                    ));
                }
            });
    };

    const deleteCart = (id) => {
        fetch(`http://localhost:9000/api/deletecart/${id}`, {
            method: "DELETE"
        })
            .then(res => res.json())
            .then(data => {
                if (data.statuscode === 1) {
                    setcart(products => products.filter(item => item._id !== id));
                }
            });
    };

    const subtotal = cart.reduce(
        (total, item) => total + Number(item.Total ?? item.Price * item.Quantity),
        0
    );
    const itemCount = cart.reduce((total, item) => total + Number(item.Quantity || 0), 0);

    return (
        <main className="velora-cart-page">
            <section className="velora-cart-banner" aria-labelledby="cart-page-title">
                <div className="velora-cart-banner-copy">
                    <p className="velora-cart-eyebrow">YOUR EDIT, BEAUTIFULLY CURATED</p>
                    <h1 id="cart-page-title">Your Shopping Cart</h1>
                    <p>Thoughtful pieces, chosen by you. Take a final look before they make their way home.</p>
                    <span className="velora-cart-count">
                        <i className="fa-solid fa-bag-shopping" aria-hidden="true" />
                        {itemCount} {itemCount === 1 ? "item" : "items"} in your bag
                    </span>
                </div>
                <div className="velora-cart-banner-image" aria-hidden="true">
                    <img
                        src="https://images.unsplash.com/photo-1668952135120-7d997b1b3778?auto=format&fit=crop&w=1200&q=85"
                        alt=""
                    />
                </div>
                <span className="velora-cart-banner-ornament" aria-hidden="true">V.</span>
            </section>

            {cart.length === 0 ? (
                <section className="velora-cart-empty" aria-labelledby="empty-cart-title">
                    <div className="velora-cart-empty-icon" aria-hidden="true">
                        <i className="fa-solid fa-bag-shopping" />
                    </div>
                    <p className="velora-cart-eyebrow">A LITTLE ROOM FOR SOMETHING LOVELY</p>
                    <h2 id="empty-cart-title">Your bag is waiting</h2>
                    <p>It looks like you haven’t found your next favourite just yet.</p>
                    <Link to="/Shop" className="velora-cart-primary-button">
                        Shop Now <span aria-hidden="true">→</span>
                    </Link>
                </section>
            ) : (
                <div className="velora-cart-content">
                    <section className="velora-cart-items" aria-label="Items in your shopping cart">
                        <div className="velora-cart-items-heading">
                            <div>
                                <p className="velora-cart-eyebrow">YOUR SELECTION</p>
                                <h2>In your bag <span>({itemCount})</span></h2>
                            </div>
                            <Link to="/Shop" className="velora-cart-back-link">
                                <i className="fa-solid fa-arrow-left" aria-hidden="true" />
                                Continue shopping
                            </Link>
                        </div>

                        <div className="velora-cart-product-list">
                            {cart.map((item) => {
                                const lineTotal = Number(item.Total ?? item.Price * item.Quantity);

                                return (
                                    <article className="velora-cart-product" key={item._id}>
                                        <div className="velora-cart-product-image">
                                            <img
                                                src={`/uploads/${item.ProductImage}`}
                                                alt={item.ProductName}
                                            />
                                        </div>

                                        <div className="velora-cart-product-info">
                                            <p className="velora-cart-product-label">VELORA COLLECTION</p>
                                            <h3>{item.ProductName}</h3>
                                            <p className="velora-cart-unit-price">{formatPrice(item.Price)} <span>each</span></p>
                                            <button
                                                className="velora-cart-remove"
                                                type="button"
                                                onClick={() => deleteCart(item._id)}
                                                aria-label={`Remove ${item.ProductName} from cart`}
                                            >
                                                <i className="fa-regular fa-trash-can" aria-hidden="true" />
                                                Remove
                                            </button>
                                        </div>

                                        <div className="velora-cart-product-controls">
                                            <span className="velora-cart-control-label">Quantity</span>
                                            <div className="velora-cart-quantity" aria-label={`Quantity: ${item.Quantity}`}>
                                                <button
                                                    type="button"
                                                    onClick={() => updateQuantity(item, item.Quantity - 1)}
                                                    disabled={Number(item.Quantity) <= 1}
                                                    aria-label={`Decrease quantity of ${item.ProductName}`}
                                                >
                                                    <i className="fa-solid fa-minus" aria-hidden="true" />
                                                </button>
                                                <span aria-live="polite">{item.Quantity}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => updateQuantity(item, Number(item.Quantity) + 1)}
                                                    aria-label={`Increase quantity of ${item.ProductName}`}
                                                >
                                                    <i className="fa-solid fa-plus" aria-hidden="true" />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="velora-cart-product-total">
                                            <span className="velora-cart-control-label">Total</span>
                                            <strong>{formatPrice(lineTotal)}</strong>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>

                        <div className="velora-cart-assurance">
                            <span><i className="fa-solid fa-box" aria-hidden="true" /> Carefully packed</span>
                            <span><i className="fa-solid fa-arrow-rotate-left" aria-hidden="true" /> Easy 7-day returns</span>
                        </div>
                    </section>

                    <aside className="velora-cart-summary" aria-labelledby="cart-summary-title">
                        <div className="velora-cart-summary-heading">
                            <p className="velora-cart-eyebrow">ALMOST YOURS</p>
                            <h2 id="cart-summary-title">Order Summary</h2>
                        </div>
                        <div className="velora-cart-summary-row">
                            <span>Subtotal</span>
                            <strong>{formatPrice(subtotal)}</strong>
                        </div>
                        <div className="velora-cart-summary-row">
                            <span>Shipping</span>
                            <strong className="velora-cart-shipping">Free</strong>
                        </div>
                        <p className="velora-cart-shipping-note">Complimentary delivery on your order</p>
                        <div className="velora-cart-summary-total">
                            <span>Grand Total</span>
                            <strong>{formatPrice(subtotal)}</strong>
                        </div>
                        <Link to="/checkout" className="velora-cart-primary-button">
                            Proceed to Checkout <span aria-hidden="true">→</span>
                        </Link>
                        <p className="velora-cart-secure-note">
                            <i className="fa-solid fa-lock" aria-hidden="true" />
                            Secure checkout, always
                        </p>
                        <Link to="/Shop" className="velora-cart-summary-continue">Continue Shopping</Link>
                    </aside>
                </div>
            )}
        </main>
    );
};
