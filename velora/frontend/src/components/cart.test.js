import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Cart } from "./cart";
import { UserContext } from "./context";

jest.mock("react-router-dom", () => ({
    Link: ({ children, to, ...props }) => require("react").createElement("a", { href: to, ...props }, children)
}));

const response = (data) => Promise.resolve({ json: () => Promise.resolve(data) });

test("updates quantity and totals, then removes the cart item", async () => {
    global.fetch = jest.fn()
        .mockImplementationOnce(() => response({
            cartdata: [{
                _id: "cart-1",
                ProductName: "Everyday Tote",
                ProductImage: "tote.jpg",
                Price: 100,
                Quantity: 1,
                Total: 100
            }]
        }))
        .mockImplementationOnce(() => response({ statuscode: 1 }))
        .mockImplementationOnce(() => response({ statuscode: 1 }))
        .mockImplementationOnce(() => response({ statuscode: 1 }));

    render(
        <UserContext.Provider value={{ uid: "user-1" }}>
            <Cart />
        </UserContext.Provider>
    );

    const summary = await screen.findByRole("complementary", { name: "Order Summary" });
    expect(global.fetch).toHaveBeenNthCalledWith(
        1,
        "http://localhost:9000/api/getcart?uid=user-1"
    );
    await waitFor(() => {
        expect(within(summary).getAllByText("₹100")).toHaveLength(2);
    });

    fireEvent.click(screen.getByRole("button", { name: "Increase quantity of Everyday Tote" }));
    await waitFor(() => {
        expect(within(summary).getAllByText("₹200")).toHaveLength(2);
    });
    expect(global.fetch).toHaveBeenNthCalledWith(
        2,
        "http://localhost:9000/api/updatecart/cart-1",
        expect.objectContaining({
            method: "PUT",
            body: JSON.stringify({ Quantity: 2, Price: 100 })
        })
    );

    fireEvent.click(screen.getByRole("button", { name: "Decrease quantity of Everyday Tote" }));
    await waitFor(() => {
        expect(within(summary).getAllByText("₹100")).toHaveLength(2);
    });

    fireEvent.click(screen.getByRole("button", { name: "Remove Everyday Tote from cart" }));
    expect(await screen.findByRole("heading", { name: "Your bag is waiting" })).toBeInTheDocument();
    expect(global.fetch).toHaveBeenNthCalledWith(
        4,
        "http://localhost:9000/api/deletecart/cart-1",
        expect.objectContaining({ method: "DELETE" })
    );
});
