import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AddProduct } from "./addproduct";

const originalFetch = global.fetch;
const originalCreateObjectURL = URL.createObjectURL;
const originalRevokeObjectURL = URL.revokeObjectURL;

const categories = [
    { _id: "category-women", CategoryName: "Women" },
    { _id: "category-men", CategoryName: "Men" }
];

const brands = [
    { _id: "brand-women", BrandName: "Studio One", CategoryId: "category-women" },
    { _id: "brand-men", BrandName: "Studio Two", CategoryId: "category-men" }
];

const installApiMocks = (addProductResponse = {
    ok: true,
    json: () => Promise.resolve({ statuscode: 1 })
}) => {
    global.fetch = jest.fn((url) => {
        if (url === "http://localhost:9000/api/getcategory") {
            return Promise.resolve({
                json: () => Promise.resolve({ categorydata: categories })
            });
        }

        if (url === "http://localhost:9000/api/getcategorybrand") {
            return Promise.resolve({
                json: () => Promise.resolve({ branddata: brands })
            });
        }

        return Promise.resolve(addProductResponse);
    });
};

afterEach(() => {
    global.fetch = originalFetch;
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    jest.restoreAllMocks();
});

test("loads categories and brands from the existing APIs and filters brands by category", async () => {
    installApiMocks();
    render(<AddProduct />);

    expect(screen.getByRole("heading", { name: "Add New Product" })).toBeInTheDocument();
    expect(screen.getByText("Add and manage products in your Velora store.")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Search anything...")).toBeInTheDocument();

    await screen.findByRole("option", { name: "Women" });
    expect(global.fetch).toHaveBeenCalledWith("http://localhost:9000/api/getcategory");
    expect(global.fetch).toHaveBeenCalledWith("http://localhost:9000/api/getcategorybrand");

    fireEvent.change(screen.getByLabelText("Category *"), {
        target: { value: "category-women" }
    });
    expect(screen.getByRole("option", { name: "Studio One" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Studio Two" })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Category Brand"), {
        target: { value: "brand-women" }
    });
    fireEvent.change(screen.getByLabelText("Category *"), {
        target: { value: "category-men" }
    });

    expect(screen.getByLabelText("Category Brand")).toHaveValue("");
    expect(screen.getByRole("option", { name: "Studio Two" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Studio One" })).not.toBeInTheDocument();
});

test("preserves required fields and submits the existing FormData including ProductImage", async () => {
    installApiMocks();
    URL.createObjectURL = jest.fn().mockReturnValue("blob:product-preview");
    URL.revokeObjectURL = jest.fn();
    jest.spyOn(window, "alert").mockImplementation(() => {});
    render(<AddProduct />);

    const form = screen.getByLabelText("Product Name *").closest("form");
    expect(screen.getByLabelText("Product Name *")).toBeRequired();
    expect(screen.getByLabelText("Product Description *")).toBeRequired();
    expect(screen.getByLabelText("Category *")).toBeRequired();
    expect(screen.getByLabelText("Price (₹) *")).toBeRequired();
    expect(screen.getByLabelText("Stock Quantity *")).toBeRequired();
    expect(screen.getByLabelText("Sale Price (₹)")).not.toBeRequired();
    expect(form.checkValidity()).toBe(false);

    await screen.findByRole("option", { name: "Women" });
    fireEvent.change(screen.getByLabelText("Product Name *"), {
        target: { value: "Linen Dress" }
    });
    fireEvent.change(screen.getByLabelText("Product Description *"), {
        target: { value: "A lightweight everyday dress." }
    });
    fireEvent.change(screen.getByLabelText("Category *"), {
        target: { value: "category-women" }
    });
    fireEvent.change(screen.getByLabelText("Category Brand"), {
        target: { value: "brand-women" }
    });
    fireEvent.change(screen.getByLabelText("Price (₹) *"), {
        target: { value: "89" }
    });
    fireEvent.change(screen.getByLabelText("Sale Price (₹)"), {
        target: { value: "69" }
    });
    fireEvent.change(screen.getByLabelText("Stock Quantity *"), {
        target: { value: "12" }
    });
    const image = new File(["image"], "linen-dress.jpg", { type: "image/jpeg" });
    fireEvent.change(screen.getByLabelText(/Click to upload image/), {
        target: { files: [image] }
    });

    expect(await screen.findByAltText("Preview of Linen Dress"))
        .toHaveAttribute("src", "blob:product-preview");
    expect(form.checkValidity()).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Add Product" }));

    await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
            "http://localhost:9000/api/addproduct",
            expect.objectContaining({ method: "post" })
        );
    });
    const formData = global.fetch.mock.calls.find(
        ([url]) => url === "http://localhost:9000/api/addproduct"
    )[1].body;
    expect(Array.from(formData.keys()).sort()).toEqual([
        "Category",
        "Price",
        "ProductDescription",
        "ProductImage",
        "ProductName",
        "SalePrice",
        "StockQuantity",
        "categorybrand"
    ]);
    expect(formData.get("ProductName")).toBe("Linen Dress");
    expect(formData.get("ProductDescription")).toBe("A lightweight everyday dress.");
    expect(formData.get("Category")).toBe("category-women");
    expect(formData.get("categorybrand")).toBe("brand-women");
    expect(formData.get("Price")).toBe("89");
    expect(formData.get("SalePrice")).toBe("69");
    expect(formData.get("StockQuantity")).toBe("12");
    expect(formData.get("ProductImage").name).toBe("linen-dress.jpg");
    expect(window.alert).toHaveBeenCalledWith("product added");
});

test("preserves the existing product submission error message", async () => {
    installApiMocks({
        ok: false,
        json: () => Promise.resolve({ message: "Request failed" })
    });
    jest.spyOn(window, "alert").mockImplementation(() => {});
    jest.spyOn(console, "error").mockImplementation(() => {});
    render(<AddProduct />);

    await screen.findByRole("option", { name: "Women" });
    fireEvent.change(screen.getByLabelText("Product Name *"), {
        target: { value: "Linen Dress" }
    });
    fireEvent.change(screen.getByLabelText("Product Description *"), {
        target: { value: "A lightweight everyday dress." }
    });
    fireEvent.change(screen.getByLabelText("Category *"), {
        target: { value: "category-women" }
    });
    fireEvent.change(screen.getByLabelText("Price (₹) *"), {
        target: { value: "89" }
    });
    fireEvent.change(screen.getByLabelText("Stock Quantity *"), {
        target: { value: "12" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Add Product" }));

    await waitFor(() => {
        expect(window.alert).toHaveBeenCalledWith("Unable to add product. Please try again.");
    });
    expect(console.error).toHaveBeenCalledWith(
        "Failed to add product:",
        expect.any(Error)
    );
});
