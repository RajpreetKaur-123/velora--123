import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Wishlist } from "./wishlist";
import { UserContext } from "./context";

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
    Link: ({ children, to, ...props }) => require("react").createElement("a", { href: to, ...props }, children),
    useNavigate: () => mockNavigate
}));

afterEach(() => {
    jest.restoreAllMocks();
    mockNavigate.mockClear();
});

const response = (data) => Promise.resolve({
    ok: true,
    json: () => Promise.resolve(data)
});

const wishlistResponse = {
    statuscode: 1,
    wishlistdata: [{
        _id: "wishlist-1",
        ProductName: "Linen Shirt",
        ProductImage: "linen-shirt.jpg",
        Price: 1800,
        Userid: "user-17"
    }]
};

const productResponse = {
    statuscode: 1,
    productdata: [{
        _id: "product-9",
        ProductName: "Linen Shirt",
        ProductImage: "linen-shirt.jpg",
        Price: 1800
    }]
};

const renderWishlist = () => render(
    <UserContext.Provider value={{ uid: "user-17" }}>
        <Wishlist />
    </UserContext.Provider>
);

test("fetches wishlist using the user ID and removes a product", async () => {
    global.fetch = jest.fn()
        .mockImplementationOnce(() => response(wishlistResponse))
        .mockImplementationOnce(() => response(productResponse))
        .mockImplementationOnce(() => response({ statuscode: 1 }));

    renderWishlist();

    expect(await screen.findByText("Linen Shirt")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove Linen Shirt from Wishlist" }));

    expect(await screen.findByRole("heading", { name: "Your wishlist is waiting" })).toBeInTheDocument();
    expect(global.fetch).toHaveBeenNthCalledWith(
        1,
        "http://localhost:9000/api/getwishlist/user-17"
    );
    expect(global.fetch).toHaveBeenNthCalledWith(
        3,
        "http://localhost:9000/api/removewishlist/wishlist-1",
        expect.objectContaining({ method: "DELETE" })
    );
});

test("adds a wishlist item to cart and links to its matching product details", async () => {
    global.fetch = jest.fn()
        .mockImplementationOnce(() => response(wishlistResponse))
        .mockImplementationOnce(() => response(productResponse))
        .mockImplementationOnce(() => response({ statuscode: 1 }));

    renderWishlist();

    fireEvent.click(await screen.findByRole("button", { name: "Add to Cart" }));

    await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledTimes(3);
    });

    expect(global.fetch).toHaveBeenNthCalledWith(
        3,
        "http://localhost:9000/api/addcart",
        expect.objectContaining({
            method: "POST",
            body: JSON.stringify({
                ProductImage: "linen-shirt.jpg",
                ProductName: "Linen Shirt",
                Quantity: 1,
                Price: 1800,
                Total: 1800,
                uid: "user-17"
            })
        })
    );
    expect(mockNavigate).toHaveBeenCalledWith("/Cart");
    expect(screen.getByRole("link", { name: "View Linen Shirt" })).toHaveAttribute(
        "href",
        "/productdetails?pid=product-9"
    );
});

test("clears the wishlist through the existing endpoint", async () => {
    const alertSpy = jest.spyOn(window, "alert").mockImplementation(() => {});
    global.fetch = jest.fn()
        .mockImplementationOnce(() => response(wishlistResponse))
        .mockImplementationOnce(() => response(productResponse))
        .mockImplementationOnce(() => response({ statuscode: 1 }));

    renderWishlist();

    fireEvent.click(await screen.findByRole("button", { name: "Clear Wishlist" }));

    expect(await screen.findByRole("heading", { name: "Your wishlist is waiting" })).toBeInTheDocument();
    expect(global.fetch).toHaveBeenNthCalledWith(
        3,
        "http://localhost:9000/api/clearwishlist/user-17",
        expect.objectContaining({ method: "DELETE" })
    );
    await waitFor(() => {
        expect(alertSpy).toHaveBeenCalledWith("Wishlist cleared successfully!");
    });
});
