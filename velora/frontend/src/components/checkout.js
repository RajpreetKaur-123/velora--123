
import React, { useContext, useState, useEffect } from "react";
import { UserContext } from "./context";
import { Link } from "react-router-dom";

const formatPrice = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN")}`;

export const Checkout = () => {
    const [cart, setcart] = useState([]);

    const { uid } = useContext(UserContext);

    const [formData, setFormData] = useState({
        FullName: "",
        EmailAddress: "",
        PhoneNumber: "",
        Address: "",
        City: "",
        State: ""
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const items=cart.map((item)=>({
            ProductName:item.ProductName,
            ProductId:item._id,
            Price:item.Price,
            Quantity:item.Quantity,
            ProductImage:item.ProductImage
        }))

        try {
            const response = await fetch("http://localhost:9000/api/addcheckout", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ...formData,
                    uid: uid,
                    Product:cart,
                    Subtotal:subtotal,
                    Total:subtotal,
                    Products:items
                })
            });

            const data = await response.json();

            if (data.statuscode === 1) {
                alert("Delivery details saved successfully!");
            } else {
                alert("Unable to save checkout details!");
            }

        } catch (error) {
            console.log("Checkout Error:", error);
        }
    };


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
    const subtotal = cart.reduce(
        (total, item) => total + Number(item.Total ?? item.Price * item.Quantity),
        0
    );




    return (
        <main className="velora-checkout-page">
            <section className="velora-checkout-banner" aria-labelledby="checkout-title">
                <div className="velora-checkout-banner-copy">
                    <p className="velora-checkout-eyebrow">THE FINAL TOUCH</p>
                    <h1 id="checkout-title">Complete Your Order</h1>
                    <p>Your considered choices, on their way to somewhere special.</p>
                    <div className="velora-checkout-step">
                        <span className="velora-checkout-step-number">01</span>
                        <span>Delivery details</span>
                        <span className="velora-checkout-step-divider" aria-hidden="true" />
                        <span className="velora-checkout-step-muted">02 &nbsp; Confirmation</span>
                    </div>
                </div>
                <div className="velora-checkout-banner-image" aria-hidden="true">
                    <img
                        src="https://images.unsplash.com/photo-1691053318576-4bf08315e877?auto=format&fit=crop&w=1200&q=85"
                        alt=""
                    />
                </div>
                <span className="velora-checkout-banner-ornament" aria-hidden="true">V.</span>
            </section>

            <div className="velora-checkout-layout">
                <section className="velora-checkout-form-card" aria-labelledby="customer-information-title">
                    <div className="velora-checkout-card-heading">
                        <span className="velora-checkout-heading-icon" aria-hidden="true">
                            <i className="fa-regular fa-address-card" />
                        </span>
                        <div>
                            <p className="velora-checkout-eyebrow">DELIVERY DETAILS</p>
                            <h2 id="customer-information-title">Customer Information</h2>
                            <p className="velora-checkout-heading-copy">Where should we send your order?</p>
                        </div>
                    </div>

                    <form className="velora-checkout-form" onSubmit={handleSubmit}>
                        <div className="velora-checkout-fields">
                            <label className="velora-checkout-field" htmlFor="checkout-full-name">
                                <span>Full Name</span>
                                <input
                                    id="checkout-full-name"
                                    type="text"
                                    name="FullName"
                                    placeholder="e.g. Aanya Sharma"
                                    autoComplete="name"
                                    value={formData.FullName}
                                    onChange={handleChange}
                                    required
                                />
                            </label>

                            <label className="velora-checkout-field" htmlFor="checkout-email">
                                <span>Email Address</span>
                                <input
                                    id="checkout-email"
                                    type="email"
                                    name="EmailAddress"
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    value={formData.EmailAddress}
                                    onChange={handleChange}
                                    required
                                />
                            </label>

                            <label className="velora-checkout-field" htmlFor="checkout-phone">
                                <span>Phone Number</span>
                                <input
                                    id="checkout-phone"
                                    type="tel"
                                    name="PhoneNumber"
                                    placeholder="+91 00000 00000"
                                    autoComplete="tel"
                                    value={formData.PhoneNumber}
                                    onChange={handleChange}
                                    required
                                />
                            </label>

                            <label className="velora-checkout-field" htmlFor="checkout-address">
                                <span>Address</span>
                                <input
                                    id="checkout-address"
                                    type="text"
                                    name="Address"
                                    placeholder="House number, street and area"
                                    autoComplete="street-address"
                                    value={formData.Address}
                                    onChange={handleChange}
                                    required
                                />
                            </label>

                            <label className="velora-checkout-field" htmlFor="checkout-city">
                                <span>City</span>
                                <select
                                    id="checkout-city"
                                    name="City"
                                    autoComplete="address-level2"
                                    value={formData.City}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select your city</option>
                                    <option value="Ludhiana">Ludhiana</option>
                                    <option value="Chandigarh">Chandigarh</option>
                                    <option value="Delhi">Delhi</option>
                                    <option value="Amritsar">Amritsar</option>
                                    <option value="Jalandhar">Jalandhar</option>
                                </select>
                            </label>

                            <label className="velora-checkout-field" htmlFor="checkout-state">
                                <span>State</span>
                                <select
                                    id="checkout-state"
                                    name="State"
                                    autoComplete="address-level1"
                                    value={formData.State}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select your state</option>
                                    <option value="Punjab">Punjab</option>
                                    <option value="Haryana">Haryana</option>
                                    <option value="Delhi">Delhi</option>
                                    <option value="Himachal Pradesh">Himachal Pradesh</option>
                                    <option value="Rajasthan">Rajasthan</option>
                                </select>
                            </label>
                        </div>

                        <div className="velora-checkout-form-footer">
                            <p><i className="fa-solid fa-lock" aria-hidden="true" /> Your details are kept secure</p>
                            <button type="submit" className="velora-checkout-place-order">
                                Place Order <span aria-hidden="true">→</span>
                            </button>
                        </div>
                    </form>
                </section>

                <aside className="velora-checkout-summary" aria-labelledby="checkout-summary-title">
                    <div className="velora-checkout-summary-heading">
                        <p className="velora-checkout-eyebrow">A THOUGHTFUL SELECTION</p>
                        <h2 id="checkout-summary-title">Order Summary</h2>
                        <p>{cart.length} {cart.length === 1 ? "piece" : "pieces"} in your order</p>
                    </div>

                    <div className="velora-checkout-products">
                        {cart.length > 0 ? cart.map((item) => (
                            <article className="velora-checkout-product" key={item._id}>
                                <div className="velora-checkout-product-image">
                                    <img
                                        src={`/uploads/${item.ProductImage}`}
                                        alt={item.ProductName}
                                    />
                                </div>
                                <div className="velora-checkout-product-info">
                                    <h3>{item.ProductName}</h3>
                                    <p>Qty: {item.Quantity} · {formatPrice(item.Price)} each</p>
                                </div>
                                <strong>{formatPrice(Number(item.Price) * Number(item.Quantity))}</strong>
                            </article>
                        )) : (
                            <p className="velora-checkout-empty">Your cart is currently empty.</p>
                        )}
                    </div>

                    <div className="velora-checkout-totals">
                        <div className="velora-checkout-total-row">
                            <span>Subtotal</span>
                            <strong>{formatPrice(subtotal)}</strong>
                        </div>
                        <div className="velora-checkout-total-row">
                            <span>Shipping</span>
                            <strong className="velora-checkout-free">Free</strong>
                        </div>
                        <p className="velora-checkout-shipping-note">Complimentary delivery on your order</p>
                        <div className="velora-checkout-grand-total">
                            <span>Grand Total</span>
                            <strong>{formatPrice(subtotal)}</strong>
                        </div>
                    </div>

                    <Link to="/Shop" className="velora-checkout-continue">
                        <i className="fa-solid fa-arrow-left" aria-hidden="true" />
                        Continue Shopping
                    </Link>
                    <p className="velora-checkout-assurance">
                        <i className="fa-solid fa-box" aria-hidden="true" />
                        Carefully packed, delivered with care
                    </p>
                </aside>
            </div>
        </main>
    );
};
