import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Contact } from "./contact";
import { Navbar } from "./navbar";
import { Footer } from "./footer";

jest.mock("react-router-dom", () => {
    const React = require("react");
    const link = ({ children, to, ...props }) => React.createElement(
        "a",
        { href: to, ...props },
        children
    );

    return {
        Link: link,
        NavLink: ({ children, to, className, end, ...props }) => React.createElement(
            "a",
            {
                href: to,
                ...props,
                className: typeof className === "function"
                    ? className({ isActive: false })
                    : className
            },
            children
        )
    };
});

const originalFetch = global.fetch;

afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
});

test("keeps all contact fields required and applies native email validation", () => {
    global.fetch = jest.fn();
    render(<Contact />);

    const form = screen.getByLabelText("Full Name").closest("form");
    expect(screen.getByLabelText("Full Name")).toBeRequired();
    expect(screen.getByLabelText("Email Address")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Email Address")).toBeRequired();
    expect(screen.getByLabelText("Subject")).toBeRequired();
    expect(screen.getByLabelText("Message")).toBeRequired();
    expect(form.checkValidity()).toBe(false);

    fireEvent.change(screen.getByLabelText("Full Name"), {
        target: { value: "Asha Kapoor" }
    });
    fireEvent.change(screen.getByLabelText("Email Address"), {
        target: { value: "not-an-email" }
    });
    fireEvent.change(screen.getByLabelText("Subject"), {
        target: { value: "Other" }
    });
    fireEvent.change(screen.getByLabelText("Message"), {
        target: { value: "A message" }
    });
    expect(form.checkValidity()).toBe(false);

    fireEvent.change(screen.getByLabelText("Email Address"), {
        target: { value: "asha@example.com" }
    });
    expect(form.checkValidity()).toBe(true);
    expect(global.fetch).not.toHaveBeenCalled();
});

test("submits the existing contact payload to the existing endpoint and clears the form on success", async () => {
    jest.spyOn(window, "alert").mockImplementation(() => {});
    global.fetch = jest.fn().mockResolvedValue({
        json: () => Promise.resolve({ statuscode: 1 })
    });
    render(<Contact />);

    fireEvent.change(screen.getByLabelText("Full Name"), {
        target: { value: "Asha Kapoor" }
    });
    fireEvent.change(screen.getByLabelText("Email Address"), {
        target: { value: "asha@example.com" }
    });
    fireEvent.change(screen.getByLabelText("Subject"), {
        target: { value: "Order Support" }
    });
    fireEvent.change(screen.getByLabelText("Message"), {
        target: { value: "I need help with my order." }
    });
    fireEvent.click(screen.getByRole("button", { name: "Send Message" }));

    await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledTimes(1);
    });
    expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:9000/api/veloracontact",
        expect.objectContaining({ method: "POST" })
    );
    expect(JSON.parse(global.fetch.mock.calls[0][1].body)).toEqual({
        FullName: "Asha Kapoor",
        EmailAddress: "asha@example.com",
        Subject: "Order Support",
        Message: "I need help with my order."
    });
    await waitFor(() => {
        expect(window.alert).toHaveBeenCalledWith("Message sent successfully!");
        expect(screen.getByLabelText("Full Name")).toHaveValue("");
        expect(screen.getByLabelText("Email Address")).toHaveValue("");
        expect(screen.getByLabelText("Subject")).toHaveValue("");
        expect(screen.getByLabelText("Message")).toHaveValue("");
    });
});

test("keeps the entered message and shows the existing error for an unsuccessful response", async () => {
    jest.spyOn(window, "alert").mockImplementation(() => {});
    global.fetch = jest.fn().mockResolvedValue({
        json: () => Promise.resolve({ statuscode: 0 })
    });
    render(<Contact />);

    fireEvent.change(screen.getByLabelText("Full Name"), {
        target: { value: "Asha Kapoor" }
    });
    fireEvent.change(screen.getByLabelText("Email Address"), {
        target: { value: "asha@example.com" }
    });
    fireEvent.change(screen.getByLabelText("Subject"), {
        target: { value: "Other" }
    });
    fireEvent.change(screen.getByLabelText("Message"), {
        target: { value: "Please get back to me." }
    });
    fireEvent.click(screen.getByRole("button", { name: "Send Message" }));

    await waitFor(() => {
        expect(window.alert).toHaveBeenCalledWith("Message could not be sent!");
    });
    expect(screen.getByLabelText("Message")).toHaveValue("Please get back to me.");
});

test("keeps the shared Navbar and Footer contact links in place", () => {
    render(
        <>
            <Navbar />
            <Footer />
        </>
    );

    expect(screen.getByRole("navigation", { name: "Main navigation" })
        .querySelector('a[href="/Contact"]')).toHaveTextContent("Contact");
    expect(screen.getByRole("navigation", { name: "Customer care" })
        .querySelector('a[href="/Contact"]')).toHaveTextContent("Contact us");
    expect(screen.getByRole("navigation", { name: "Explore" })
        .querySelector('a[href="/Shop"]')).toHaveTextContent("Shop all");
});
