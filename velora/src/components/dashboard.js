import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { DashboardHeader } from "./dashboardheader";
import { Chart as ChartJs, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title, PointElement, LineElement } from "chart.js";
import { Bar, Pie } from "react-chartjs-2";

ChartJs.register(
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    ArcElement,
    PointElement,
    Tooltip,
    Legend,
    Title
);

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

const formatPrice = (amount) => {
    if (amount === null || amount === undefined || amount === "") {
        return "—";
    }

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(Number(amount));
};

const getOrderStatusTone = (status) => {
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

export const Dashboard = () => {
    const [totalproducts, settotalproducts] = useState("");
    const [totalcategory, settotalcategory] = useState("");
    const [totalbrand, settotalbrand] = useState("");
    const [totalorder, settotalorder] = useState("");
    const [products, setProducts] = useState([]);
    const [recentorders, setrecentorders] = useState([]);

    useEffect(() => {
        fetch("http://localhost:9000/api/getproducts")
            .then(response => response.json())
            .then(data => {
                if (data.statuscode === 1) {
                    settotalproducts(data.productdata.length);
                    setProducts(data.productdata);
                }
            });
    }, []);

    useEffect(() => {
        fetch("http://localhost:9000/api/getcategory")
            .then(response => response.json())
            .then(data => {
                if (data.statuscode === 1) {
                    settotalcategory(data.categorydata.length);
                }
            });

    }, []);
    useEffect(() => {

        fetch("http://localhost:9000/api/getcategorybrand")
            .then(response => response.json())
            .then(data => {
                if (data.statuscode === 1) {
                    settotalbrand(data.branddata.length);
                }

            });
    }, []);

    useEffect(() => {
        fetch("http://localhost:9000/api/getcheckout")
            .then(response => response.json())
            .then(data => {
                if (data.statuscode === 1) {
                    settotalorder(data.checkoutdata.length);
                }
            });
    }, []);

    useEffect(() => {
        fetch("http://localhost:9000/api/getcheckout")
            .then(response => response.json())
            .then(data => {
                console.log("orders:", data);
                if (data.statuscode === 1) {
                    setrecentorders(data.checkoutdata);
                }
            });
    }, []);

    const bardata = {
        labels: ["Products", "Categories", "Brands", "Orders"],
        datasets: [
            {
                label: "Velora Store",
                data: [
                    totalproducts,
                    totalcategory,
                    totalbrand,
                    totalorder
                ],
                backgroundColor: [
                    "#7B2438",
                    "#D9C3AA",
                    "#F3DFD2",
                    "#754C3A"
                ]
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: true,
                position: "bottom"
            }
        }
    };

    const latestOrders = recentorders
        .slice()
        .sort((first, second) => new Date(second.OrderDate) - new Date(first.OrderDate))
        .slice(0, 5);

    return (
        <main className="dashboard-page">
            <DashboardHeader />

            <header className="dashboard-overview-heading">
                <div>
                    <p className="dashboard-eyebrow">VELORA / ADMINISTRATION</p>
                    <h1>Dashboard Overview</h1>
                    <p>Welcome to your Velora admin dashboard.</p>
                </div>
                <Link className="dashboard-add-product" to="/AddProduct">
                    <i className="fa-solid fa-plus" aria-hidden="true" />
                    Add Product
                </Link>
            </header>

            <section className="dashboard-cards" aria-label="Store statistics">
                <article className="dashboard-card">
                    <span className="dashboard-stat-icon is-products" aria-hidden="true">
                        <i className="fa-solid fa-box" />
                    </span>
                    <div className="dashboard-stat-copy">
                        <p>Total Products</p>
                        <strong>{totalproducts === "" ? "—" : totalproducts}</strong>
                    </div>
                </article>

                <article className="dashboard-card">
                    <span className="dashboard-stat-icon is-categories" aria-hidden="true">
                        <i className="fa-solid fa-table-cells-large" />
                    </span>
                    <div className="dashboard-stat-copy">
                        <p>Total Categories</p>
                        <strong>{totalcategory === "" ? "—" : totalcategory}</strong>
                    </div>
                </article>

                <article className="dashboard-card">
                    <span className="dashboard-stat-icon is-brands" aria-hidden="true">
                        <i className="fa-solid fa-tag" />
                    </span>
                    <div className="dashboard-stat-copy">
                        <p>Total Brands</p>
                        <strong>{totalbrand === "" ? "—" : totalbrand}</strong>
                    </div>
                </article>

                <article className="dashboard-card">
                    <span className="dashboard-stat-icon is-orders" aria-hidden="true">
                        <i className="fa-solid fa-bag-shopping" />
                    </span>
                    <div className="dashboard-stat-copy">
                        <p>Total Orders</p>
                        <strong>{totalorder === "" ? "—" : totalorder}</strong>
                    </div>
                </article>
            </section>

            <section className="dashboard-charts" aria-label="Store analytics">
                <article className="dashboard-chart">
                    <div className="dashboard-section-heading">
                        <div>
                            <p className="dashboard-section-eyebrow">LIVE METRICS</p>
                            <h2>Store Overview</h2>
                        </div>
                        <span className="dashboard-chart-icon" aria-hidden="true">
                            <i className="fa-solid fa-chart-column" />
                        </span>
                    </div>
                    <div className="chart-box">
                        <Bar data={bardata} options={chartOptions} />
                    </div>
                </article>

                <article className="dashboard-chart">
                    <div className="dashboard-section-heading">
                        <div>
                            <p className="dashboard-section-eyebrow">BY COLLECTION</p>
                            <h2>Store Distribution</h2>
                        </div>
                        <span className="dashboard-chart-icon" aria-hidden="true">
                            <i className="fa-solid fa-chart-pie" />
                        </span>
                    </div>
                    <div className="chart-box">
                        <Pie data={bardata} options={chartOptions} />
                    </div>
                </article>
            </section>

            <section className="dashboard-bottom">
                <section className="recent-orders" aria-labelledby="recent-orders-title">
                    <header className="dashboard-panel-heading">
                        <div>
                            <p className="dashboard-section-eyebrow">LATEST ACTIVITY</p>
                            <h2 id="recent-orders-title">Recent Orders</h2>
                        </div>
                        <span className="dashboard-panel-count">
                            {recentorders.length} {recentorders.length === 1 ? "order" : "orders"}
                        </span>
                    </header>

                    {latestOrders.length === 0 ? (
                        <p className="dashboard-empty-state">No orders available yet.</p>
                    ) : (
                        <div className="recent-orders-table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th scope="col">Order ID</th>
                                        <th scope="col">Customer</th>
                                        <th scope="col">Date</th>
                                        <th scope="col">Status</th>
                                        <th scope="col">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {latestOrders.map((order, index) => (
                                        <tr key={order._id || `${order.FullName}-${index}`}>
                                            <td className="dashboard-order-id">{order._id || "—"}</td>
                                            <td>{order.FullName || "—"}</td>
                                            <td>{formatOrderDate(order.OrderDate)}</td>
                                            <td>
                                                <span className={`dashboard-order-status ${getOrderStatusTone(order.OrderStatus)}`}>
                                                    {order.OrderStatus || "—"}
                                                </span>
                                            </td>
                                            <td className="dashboard-order-total">{formatPrice(order.Total)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <section className="top-products" aria-labelledby="catalogue-products-title">
                    <header className="dashboard-panel-heading">
                        <div>
                            <p className="dashboard-section-eyebrow">YOUR LIVE CATALOGUE</p>
                            <h2 id="catalogue-products-title">Products in Your Catalogue</h2>
                        </div>
                        <span className="dashboard-panel-count">
                            {products.length} {products.length === 1 ? "product" : "products"}
                        </span>
                    </header>

                    {products.length === 0 ? (
                        <p className="dashboard-empty-state">No products available yet.</p>
                    ) : (
                        <div className="top-products-content">
                            {products.slice(0, 5).map((product, index) => (
                                <article
                                    className="dashboard-product-item"
                                    key={product._id || `${product.ProductName}-${index}`}
                                >
                                    <div className="dashboard-product-image">
                                        {product.ProductImage ? (
                                            <img
                                                src={`/uploads/${product.ProductImage}`}
                                                alt={product.ProductName || "Product"}
                                                loading="lazy"
                                            />
                                        ) : (
                                            <i className="fa-regular fa-image" aria-hidden="true" />
                                        )}
                                    </div>
                                    <div className="dashboard-product-copy">
                                        <h3>{product.ProductName || "Unnamed product"}</h3>
                                        <p>In your catalogue</p>
                                    </div>
                                    <strong>{formatPrice(product.SalePrice || product.Price)}</strong>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </section>
        </main>
    );
};
