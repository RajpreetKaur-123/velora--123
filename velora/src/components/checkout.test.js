import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Checkout } from "./checkout";
import { UserContext } from "./context";

afterEach(() => {
    jest.restoreAllMocks();
});

jest.mock("react-router-dom", () => ({
    Link: ({ children, to, ...props }) => require("react").createElement("a", { href: to, ...props }, children)
}));

const response = (data) => Promise.resolve({ json: () => Promise.resolve(data) });

test("submits customer details and actual cart contents to the existing checkout endpoint", async () => {
    jest.spyOn(window, "alert").mockImplementation(() => {});
    global.fetch = jest.fn()
        .mockImplementationOnce(() => response({
            cartdata: [{
                _id: "cart-123",
                ProductName: "Silk Scarf",
                ProductImage: "silk-scarf.jpg",
                Price: 1250,
                Quantity: 2,
                Total: 2500
            }]
        }))
        .mockImplementationOnce(() => response({ statuscode: 1 }));

    render(
        <UserContext.Provider value={{ uid: "customer-42" }}>
            <Checkout />
        </UserContext.Provider>
    );

    expect(await screen.findByText("Silk Scarf")).toBeInTheDocument();
    const summary = await screen.findByRole("complementary", { name: "Order Summary" });
    expect(within(summary).getAllByText("₹2,500")).toHaveLength(3);

    fireEvent.change(screen.getByLabelText("Full Name"), { target: { value: "Asha Kapoor" } });
    fireEvent.change(screen.getByLabelText("Email Address"), { target: { value: "asha@example.com" } });
    fireEvent.change(screen.getByLabelText("Phone Number"), { target: { value: "9876543210" } });
    fireEvent.change(screen.getByLabelText("Address"), { target: { value: "12 Rose Avenue" } });
    fireEvent.change(screen.getByLabelText("City"), { target: { value: "Ludhiana" } });
    fireEvent.change(screen.getByLabelText("State"), { target: { value: "Punjab" } });
    fireEvent.click(screen.getByRole("button", { name: "Place Order" }));

    await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    expect(global.fetch).toHaveBeenNthCalledWith(
        1,
        "http://localhost:9000/api/getcart?uid=customer-42"
    );
    expect(global.fetch).toHaveBeenNthCalledWith(
        2,
        "http://localhost:9000/api/addcheckout",
        expect.objectContaining({ method: "POST" })
    );

    const submittedOrder = JSON.parse(global.fetch.mock.calls[1][1].body);
    expect(submittedOrder).toMatchObject({
        FullName: "Asha Kapoor",
        EmailAddress: "asha@example.com",
        PhoneNumber: "9876543210",
        Address: "12 Rose Avenue",
        City: "Ludhiana",
        State: "Punjab",
        uid: "customer-42",
        Subtotal: 2500,
        Total: 2500,
        Products: [{
            ProductName: "Silk Scarf",
            ProductId: "cart-123",
            Price: 1250,
            Quantity: 2,
            ProductImage: "silk-scarf.jpg"
        }]
    });
    await waitFor(() => {
        expect(window.alert).toHaveBeenCalledWith("Delivery details saved successfully!");
    });
});
