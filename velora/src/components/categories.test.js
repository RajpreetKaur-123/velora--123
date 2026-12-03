import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Category } from "./categories";

const originalFetch = global.fetch;
const originalCreateObjectURL = URL.createObjectURL;
const originalRevokeObjectURL = URL.revokeObjectURL;

afterEach(() => {
    global.fetch = originalFetch;
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    jest.restoreAllMocks();
});

test("loads and displays real categories and keeps the admin header", async () => {
    global.fetch = jest.fn().mockResolvedValue({
        json: () => Promise.resolve({
            categorydata: [{
                _id: "category-1",
                CategoryName: "Eveningwear",
                CategoryImage: "eveningwear.jpg"
            }]
        })
    });

    render(<Category />);

    expect(screen.getByRole("heading", { name: "Category Management" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "All Categories" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Search anything...")).toBeInTheDocument();
    expect(await screen.findByRole("img", { name: "Eveningwear" }))
        .toHaveAttribute("src", "/uploads/eveningwear.jpg");
    expect(screen.getByLabelText("Select Category")).toHaveTextContent("Eveningwear");
    expect(global.fetch).toHaveBeenCalledWith("http://localhost:9000/api/getcategory");
});

test("preserves category name validation and submits the existing image payload", async () => {
    jest.spyOn(window, "alert").mockImplementation(() => {});
    URL.createObjectURL = jest.fn().mockReturnValue("blob:category-preview");
    URL.revokeObjectURL = jest.fn();
    global.fetch = jest.fn()
        .mockResolvedValueOnce({
            json: () => Promise.resolve({ categorydata: [] })
        })
        .mockResolvedValueOnce({
            ok: true,
            json: () => Promise.resolve({ statuscode: 1 })
        });

    render(<Category />);

    const categoryName = screen.getByLabelText("Category Name");
    const categoryImage = screen.getByLabelText("Category Image");
    const form = categoryName.closest("form");
    expect(categoryName).toBeRequired();
    expect(categoryImage).not.toBeRequired();
    expect(form.checkValidity()).toBe(false);

    fireEvent.change(categoryName, { target: { value: "Footwear" } });
    const imageFile = new File(["image"], "footwear.jpg", { type: "image/jpeg" });
    fireEvent.change(categoryImage, { target: { files: [imageFile] } });

    expect(await screen.findByAltText("Selected category preview"))
        .toHaveAttribute("src", "blob:category-preview");

    fireEvent.click(screen.getByRole("button", { name: "Add Category" }));

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
    expect(global.fetch).toHaveBeenLastCalledWith(
        "http://localhost:9000/api/addcategory",
        expect.objectContaining({ method: "post" })
    );
    const formData = global.fetch.mock.calls[1][1].body;
    expect(formData.get("CategoryName")).toBe("Footwear");
    expect(formData.get("pic").name).toBe("footwear.jpg");
    expect(window.alert).toHaveBeenCalledWith("added");
});

test("keeps the existing category submission error message", async () => {
    jest.spyOn(window, "alert").mockImplementation(() => {});
    global.fetch = jest.fn()
        .mockResolvedValueOnce({
            json: () => Promise.resolve({ categorydata: [] })
        })
        .mockResolvedValueOnce({
            ok: true,
            json: () => Promise.resolve({ statuscode: 0 })
        });

    render(<Category />);
    fireEvent.change(screen.getByLabelText("Category Name"), {
        target: { value: "Footwear" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Add Category" }));

    await waitFor(() => {
        expect(window.alert).toHaveBeenCalledWith("not added");
    });
});

test("keeps the existing Add Brand endpoint and FormData field names", async () => {
    jest.spyOn(window, "alert").mockImplementation(() => {});
    global.fetch = jest.fn()
        .mockResolvedValueOnce({
            json: () => Promise.resolve({
                categorydata: [{ _id: "category-1", CategoryName: "Eveningwear" }]
            })
        })
        .mockResolvedValueOnce({
            json: () => Promise.resolve({ statuscode: 1 })
        });

    render(<Category />);

    await screen.findByRole("option", { name: "Eveningwear" });
    fireEvent.change(screen.getByLabelText("Select Category"), {
        target: { value: "category-1" }
    });
    fireEvent.change(screen.getByLabelText("Brand Name"), {
        target: { value: "Atelier" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Add Brand" }));

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
    expect(global.fetch).toHaveBeenLastCalledWith(
        "http://localhost:9000/api/addcategorybrand",
        expect.objectContaining({ method: "post" })
    );
    const formData = global.fetch.mock.calls[1][1].body;
    expect(formData.get("BrandName")).toBe("Atelier");
    expect(formData.get("BrandImage")).toBe("");
    expect(formData.get("CategoryId")).toBe("category-1");
    expect(window.alert).toHaveBeenCalledWith("Brand Added Successfully");
});
