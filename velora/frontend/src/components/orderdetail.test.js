import React from "react";
import { render, screen } from "@testing-library/react";
import { OrderDetails } from "./orderdetail";
import { UserContext } from "./context";

let mockOrderId = "order-2048";

jest.mock("react-router-dom", () => ({
    Link: ({ children, to, ...props }) => require("react").createElement("a", { href: to, ...props }, children),
    useSearchParams: () => [
        new URLSearchParams(mockOrderId ? `orderId=${encodeURIComponent(mockOrderId)}` : "")
    ]
}));

afterEach(() => {
    mockOrderId = "order-2048";
});

const response = (data) => Promise.resolve({
    ok: true,
    json: () => Promise.resolve(data)
});

const orderData = {
    _id: "order-2048",
    OrderDate: "2026-12-02T12:00:00",
    OrderStatus: "Shipped",
    FullName: "Asha Kapoor",
    EmailAddress: "asha@example.com",
    PhoneNumber: 9876543210,
    Address: "12 Rose Avenue",
    City: "Ludhiana",
    State: "Punjab",
    Products: [{
        _id: "product-1",
        ProductName: "Linen Shirt",
        ProductImage: "linen-shirt.jpg",
        Quantity: 2,
        Price: 1200
    }],
    Subtotal: 2400,
    Shipping: 0,
    Total: 2400
};

const renderOrderDetails = (uid = "user-58") => render(
    <UserContext.Provider value={{ uid }}>
        <OrderDetails />
    </UserContext.Provider>
);

test("loads and renders the matching order from the authenticated user's orders", async () => {
    global.fetch = jest.fn(() => response({
        statuscode: 1,
        checkoutdata: [
            { ...orderData, _id: "another-order" },
            orderData
        ]
    }));

    renderOrderDetails();

    expect(await screen.findByText("order-2048")).toBeInTheDocument();
    expect(screen.getByText("Shipped")).toHaveClass("is-shipped");
    expect(screen.getByText("Asha Kapoor")).toBeInTheDocument();
    expect(screen.getByText("asha@example.com")).toBeInTheDocument();
    expect(screen.getByText("9876543210")).toBeInTheDocument();
    expect(screen.getByText("12 Rose Avenue, Ludhiana, Punjab")).toBeInTheDocument();
    expect(screen.getByText("Linen Shirt")).toBeInTheDocument();
    expect(screen.getByText("Quantity: 2")).toBeInTheDocument();
    expect(screen.getByText("₹1,200 each")).toBeInTheDocument();
    expect(screen.getAllByText("₹2,400")).toHaveLength(3);
    expect(screen.getByText("Free (₹0)")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to My Orders" })).toHaveAttribute("href", "/myorders");
    expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:9000/api/getcheckout/user-58"
    );
});

test("handles an order ID that does not belong to the fetched orders", async () => {
    mockOrderId = "unknown-order";
    global.fetch = jest.fn(() => response({
        statuscode: 1,
        checkoutdata: [orderData]
    }));

    renderOrderDetails();

    expect(await screen.findByRole("heading", { name: "Order unavailable" })).toBeInTheDocument();
    expect(screen.getByText("We couldn't find an order matching that ID.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to My Orders" })).toBeInTheDocument();
});

test("handles a missing order ID without making an API request", async () => {
    mockOrderId = "";
    global.fetch = jest.fn();

    renderOrderDetails();

    expect(await screen.findByRole("heading", { name: "Order unavailable" })).toBeInTheDocument();
    expect(screen.getByText("An order ID is required to view order details.")).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
});
