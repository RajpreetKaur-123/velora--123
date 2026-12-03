import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Register } from "./register";

jest.mock("react-router-dom", () => {
    const React = require("react");

    return {
        Link: ({ children, to, ...props }) => React.createElement(
            "a",
            { href: to, ...props },
            children
        )
    };
});

const originalFetch = global.fetch;

const fillRegistrationForm = () => {
    fireEvent.change(screen.getByLabelText("Full Name"), {
        target: { value: "Asha Kapoor" }
    });
    fireEvent.change(screen.getByLabelText("Email Address"), {
        target: { value: "asha@example.com" }
    });
    fireEvent.change(screen.getByLabelText("Password"), {
        target: { value: "velora-secret" }
    });
};

afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
});

test("keeps all registration fields labeled with their existing names and types", () => {
    render(<Register />);

    expect(screen.getByLabelText("Full Name")).toHaveAttribute("name", "FullName");
    expect(screen.getByLabelText("Email Address")).toHaveAttribute("name", "EmailAddress");
    expect(screen.getByLabelText("Email Address")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Password")).toHaveAttribute("name", "Password");
    expect(screen.getByLabelText("Confirm Password")).toHaveAttribute(
        "name",
        "Confirmpassword"
    );
    expect(screen.getByLabelText("Full Name")).toHaveAttribute(
        "placeholder",
        "Enter your full name"
    );
    expect(screen.getByLabelText("Email Address")).toHaveAttribute(
        "placeholder",
        "Enter your email address"
    );
});

test("shows the existing password mismatch validation without submitting", () => {
    jest.spyOn(window, "alert").mockImplementation(() => {});
    global.fetch = jest.fn();
    render(<Register />);

    fillRegistrationForm();
    fireEvent.change(screen.getByLabelText("Confirm Password"), {
        target: { value: "different-secret" }
    });
    fireEvent.submit(screen.getByLabelText("Full Name").closest("form"));

    expect(window.alert).toHaveBeenCalledWith("passwords do not match!");
    expect(global.fetch).not.toHaveBeenCalled();
});

test("toggles each password field without changing its value", () => {
    render(<Register />);
    const password = screen.getByLabelText("Password");
    const confirmation = screen.getByLabelText("Confirm Password");

    fireEvent.change(password, { target: { value: "velora-secret" } });
    fireEvent.change(confirmation, { target: { value: "velora-secret" } });
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    fireEvent.click(screen.getByRole("button", { name: "Show confirm password" }));

    expect(password).toHaveAttribute("type", "text");
    expect(password).toHaveValue("velora-secret");
    expect(confirmation).toHaveAttribute("type", "text");
    expect(confirmation).toHaveValue("velora-secret");
});

test("submits the existing registration payload and clears the fields on success", async () => {
    jest.spyOn(window, "alert").mockImplementation(() => {});
    global.fetch = jest.fn().mockResolvedValue({
        json: () => Promise.resolve({ statuscode: 1 })
    });
    render(<Register />);

    fillRegistrationForm();
    fireEvent.change(screen.getByLabelText("Confirm Password"), {
        target: { value: "velora-secret" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    await waitFor(() => {
        expect(window.alert).toHaveBeenCalledWith("Account created successfully!");
        expect(screen.getByLabelText("Full Name")).toHaveValue("");
        expect(screen.getByLabelText("Email Address")).toHaveValue("");
        expect(screen.getByLabelText("Password")).toHaveValue("");
        expect(screen.getByLabelText("Confirm Password")).toHaveValue("");
    });

    expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:9000/api/veloralogin",
        expect.objectContaining({
            method: "POST",
            headers: { "Content-type": "application/json" },
            body: JSON.stringify({
                FullName: "Asha Kapoor",
                EmailAddress: "asha@example.com",
                Password: "velora-secret",
                Confirmpassword: "velora-secret"
            })
        })
    );
});

test("preserves the entered details and existing message when email is already registered", async () => {
    jest.spyOn(window, "alert").mockImplementation(() => {});
    global.fetch = jest.fn().mockResolvedValue({
        json: () => Promise.resolve({ statuscode: 2 })
    });
    render(<Register />);

    fillRegistrationForm();
    fireEvent.change(screen.getByLabelText("Confirm Password"), {
        target: { value: "velora-secret" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    await waitFor(() => {
        expect(window.alert).toHaveBeenCalledWith("This email is already registered!");
    });
    expect(screen.getByLabelText("Full Name")).toHaveValue("Asha Kapoor");
});

test("links back to the existing Login route", () => {
    render(<Register />);

    expect(screen.getByRole("link", { name: "Login" })).toHaveAttribute(
        "href",
        "/login"
    );
});
