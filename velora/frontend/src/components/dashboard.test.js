import React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import { Dashboard } from "./dashboard";

jest.mock("react-router-dom", () => {
    const ReactModule = require("react");

    return {
        Link: ({ children, to, ...props }) => ReactModule.createElement(
            "a",
            { href: to, ...props },
            children
        )
    };
});

jest.mock("react-chartjs-2", () => {
    const ReactModule = require("react");
    const chart = (testId) => ({ data, options }) => ReactModule.createElement(
        "div",
        {
            "data-testid": testId,
            "data-chart-data": JSON.stringify(data),
            "data-chart-options": JSON.stringify(options)
        }
    );

    return {
        Bar: chart("bar-chart"),
        Pie: chart("pie-chart"),
        Line: () => null
    };
});

const originalFetch = global.fetch;

const products = [
    {
        _id: "product-scarf",
        ProductName: "Silk Scarf",
        ProductImage: "silk-scarf.jpg",
        Price: 1250
    },
    {
        _id: "product-tote",
        ProductName: "Everyday Tote",
        ProductImage: "everyday-tote.jpg",
        Price: 2400
    }
];

const orders = [
    {
        _id: "order-older-123",
        FullName: "Mira Singh",
        OrderDate: "2026-11-28T10:00:00.000Z",
        OrderStatus: "Delivered",
        Total: 2400,
        Products: [{ ProductName: "Everyday Tote", Quantity: 1 }]
    },
    {
        _id: "order-newer-456",
        FullName: "Asha Kapoor",
        OrderDate: "2026-12-01T10:00:00.000Z",
        OrderStatus: "Processing",
        Total: 1250,
        Products: [{ ProductName: "Silk Scarf", Quantity: 1 }]
    }
];

const installDashboardApiMocks = () => {
    global.fetch = jest.fn((url) => {
        const responses = {
            "http://localhost:9000/api/getproducts": {
                statuscode: 1,
                productdata: products
            },
            "http://localhost:9000/api/getcategory": {
                statuscode: 1,
                categorydata: [{}, {}]
            },
            "http://localhost:9000/api/getcategorybrand": {
                statuscode: 1,
                branddata: [{}]
            },
            "http://localhost:9000/api/getcheckout": {
                statuscode: 1,
                checkoutdata: orders
            }
        };

        return Promise.resolve({
            json: () => Promise.resolve(responses[url])
        });
    });
};

beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
});

test("displays live API totals and feeds the same dynamic data to both charts", async () => {
    installDashboardApiMocks();
    render(<Dashboard />);

    const statistics = screen.getByLabelText("Store statistics");
    await waitFor(() => {
        expect(within(statistics).getByText("Total Products").nextSibling).toHaveTextContent("2");
        expect(within(statistics).getByText("Total Categories").nextSibling).toHaveTextContent("2");
        expect(within(statistics).getByText("Total Brands").nextSibling).toHaveTextContent("1");
        expect(within(statistics).getByText("Total Orders").nextSibling).toHaveTextContent("2");
    });

    const expectedChartData = {
        labels: ["Products", "Categories", "Brands", "Orders"],
        datasets: [{
            label: "Velora Store",
            data: [2, 2, 1, 2],
            backgroundColor: ["#7B2438", "#D9C3AA", "#F3DFD2", "#754C3A"]
        }]
    };
    expect(JSON.parse(screen.getByTestId("bar-chart").dataset.chartData)).toEqual(expectedChartData);
    expect(JSON.parse(screen.getByTestId("pie-chart").dataset.chartData)).toEqual(expectedChartData);
    expect(JSON.parse(screen.getByTestId("bar-chart").dataset.chartOptions).plugins.legend.display).toBe(true);
    expect(JSON.parse(screen.getByTestId("pie-chart").dataset.chartOptions).plugins.legend.position).toBe("bottom");
    expect(global.fetch).toHaveBeenCalledTimes(5);
    expect(global.fetch.mock.calls.map(([url]) => url)).toEqual([
        "http://localhost:9000/api/getproducts",
        "http://localhost:9000/api/getcategory",
        "http://localhost:9000/api/getcategorybrand",
        "http://localhost:9000/api/getcheckout",
        "http://localhost:9000/api/getcheckout"
    ]);
});

test("shows actual recent orders and catalogue products without invented sales data", async () => {
    installDashboardApiMocks();
    render(<Dashboard />);

    expect(await screen.findByText("order-newer-456")).toBeInTheDocument();
    expect(screen.getByText("Asha Kapoor")).toBeInTheDocument();
    expect(screen.getByText("Processing")).toHaveClass("is-processing");
    expect(within(screen.getByRole("region", { name: "Recent Orders" }))
        .getByText("₹1,250")).toBeInTheDocument();
    expect(screen.getByText("order-older-123")).toBeInTheDocument();

    const catalogue = screen.getByLabelText("Products in Your Catalogue");
    expect(within(catalogue).getByText("Silk Scarf")).toBeInTheDocument();
    expect(within(catalogue).getByText("Everyday Tote")).toBeInTheDocument();
    expect(within(catalogue).getAllByText("In your catalogue")).toHaveLength(2);
    expect(within(catalogue).queryByText(/sales|sold|rank/i)).not.toBeInTheDocument();
    expect(within(catalogue).getByAltText("Silk Scarf")).toHaveAttribute(
        "src",
        "/uploads/silk-scarf.jpg"
    );
});

test("keeps the existing DashboardHeader and links product management to its route", async () => {
    installDashboardApiMocks();
    render(<Dashboard />);

    await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledTimes(5);
        expect(screen.getByText("Total Products").nextSibling).toHaveTextContent("2");
    });
    expect(screen.getByPlaceholderText("Search anything...")).toBeInTheDocument();
    expect(screen.getByText("Admin")).toBeInTheDocument();
    const addProduct = screen.getByRole("link", { name: "Add Product" });
    expect(addProduct).toHaveAttribute("href", "/AddProduct");
});

test("shows actual empty states when the APIs return no records", async () => {
    global.fetch = jest.fn().mockResolvedValue({
        json: () => Promise.resolve({
            statuscode: 1,
            productdata: [],
            categorydata: [],
            branddata: [],
            checkoutdata: []
        })
    });
    render(<Dashboard />);

    expect(await screen.findByText("No orders available yet.")).toBeInTheDocument();
    expect(screen.getByText("No products available yet.")).toBeInTheDocument();
    await waitFor(() => {
        expect(screen.getByText("Total Products").nextSibling).toHaveTextContent("0");
        expect(screen.getByText("Total Categories").nextSibling).toHaveTextContent("0");
        expect(screen.getByText("Total Brands").nextSibling).toHaveTextContent("0");
        expect(screen.getByText("Total Orders").nextSibling).toHaveTextContent("0");
    });
});
