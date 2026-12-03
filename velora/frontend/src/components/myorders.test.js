import React from "react";
import { render, screen } from "@testing-library/react";
import { MyOrders } from "./myorders";
import { UserContext } from "./context";

jest.mock("react-router-dom", () => ({
    Link: ({ children, to, ...props }) => require("react").createElement("a", { href: to, ...props }, children)
}));

const response = (data) => Promise.resolve({
    ok: true,
    json: () => Promise.resolve(data)
});

const renderOrders = (uid = "user-58") => render(
    <UserContext.Provider value={{ uid }}>
        <MyOrders />
    </UserContext.Provider>
);

test("fetches and renders order details from the existing API", async () => {
    global.fetch = jest.fn(() => response({
        statuscode: 1,
        checkoutdata: [
            {
                _id: "order-2048",
                OrderDate: "2026-12-02T12:00:00",
                OrderStatus: "Shipped",
                Total: 3600,
                Products: [{
                    _id: "order-product-1",
                    ProductName: "Linen Shirt",
                    ProductImage: "linen-shirt.jpg",
                    Quantity: 2,
                    Price: 1800
                }]
            },
            {
                _id: "order-without-items",
                Products: []
            }
        ]
    }));

    renderOrders();

    expect(await screen.findByText("order-2048")).toBeInTheDocument();
    expect(screen.queryByText("order-without-items")).not.toBeInTheDocument();
    expect(screen.getByText("Shipped")).toHaveClass("is-shipped");
    expect(screen.getByText("Linen Shirt")).toBeInTheDocument();
    expect(screen.getByText("Quantity: 2")).toBeInTheDocument();
    expect(screen.getByText("₹1,800 each")).toBeInTheDocument();
    expect(screen.getAllByText("₹3,600")).toHaveLength(2);
    expect(screen.getByAltText("Linen Shirt")).toHaveAttribute(
        "src",
        "/uploads/linen-shirt.jpg"
    );

    const dateLabel = screen.getByText("ORDER DATE");
    expect(dateLabel.parentElement.textContent).toMatch(/2026/);
    expect(screen.getByRole("link", { name: "View Details" })).toHaveAttribute(
        "href",
        "/orderdetail?orderId=order-2048"
    );
    expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:9000/api/getcheckout/user-58"
    );
});

test("shows the empty state and continue-shopping link when no orders are returned", async () => {
    global.fetch = jest.fn(() => response({
        statuscode: 1,
        checkoutdata: []
    }));

    renderOrders();

    expect(await screen.findByRole("heading", { name: "No orders just yet" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Continue Shopping" })).toHaveAttribute("href", "/Shop");
});
