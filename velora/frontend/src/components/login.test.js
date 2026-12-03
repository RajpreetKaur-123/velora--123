import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Login } from "./login";
import { UserContext } from "./context";

const mockNavigate = jest.fn();
const originalFetch = global.fetch;

jest.mock("react-router-dom", () => {
    const React = require("react");

    return {
        Link: ({ children, to, ...props }) => React.createElement(
            "a",
            { href: to, ...props },
            children
        ),
        useNavigate: () => mockNavigate
    };
});

const renderLogin = (contextValues = {}) => {
    const context = {
        setutype: jest.fn(),
        setuid: jest.fn(),
        setEmail: jest.fn(),
        ...contextValues
    };

    render(
        <UserContext.Provider value={context}>
            <Login />
        </UserContext.Provider>
    );

    return context;
};

afterEach(() => {
    global.fetch = originalFetch;
    localStorage.clear();
    jest.restoreAllMocks();
    mockNavigate.mockClear();
});

test("keeps required email and password validation", () => {
    global.fetch = jest.fn();
    renderLogin();

    const email = screen.getByLabelText("Email Address");
    const password = screen.getByLabelText("Password");
    const form = email.closest("form");

    expect(email).toBeRequired();
    expect(email).toHaveAttribute("type", "email");
    expect(password).toBeRequired();
    expect(form.checkValidity()).toBe(false);

    fireEvent.change(email, { target: { value: "not-an-email" } });
    fireEvent.change(password, { target: { value: "secret" } });
    expect(form.checkValidity()).toBe(false);
    expect(global.fetch).not.toHaveBeenCalled();
});

test("toggles password visibility without changing the entered password", () => {
    renderLogin();

    const password = screen.getByLabelText("Password");
    fireEvent.change(password, { target: { value: "velora-secret" } });

    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(password).toHaveAttribute("type", "text");
    expect(password).toHaveValue("velora-secret");

    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(password).toHaveAttribute("type", "password");
    expect(password).toHaveValue("velora-secret");
});

test("submits existing credentials and preserves JWT and UserContext authentication behavior", async () => {
    global.fetch = jest.fn().mockResolvedValue({
        json: () => Promise.resolve({
            statuscode: 1,
            jwtoken: "mock-jwt-token",
            data: {
                email: "asha@example.com",
                id: "customer-42",
                usertype: "User"
            }
        })
    });
    const context = renderLogin();

    fireEvent.change(screen.getByLabelText("Email Address"), {
        target: { value: "asha@example.com" }
    });
    fireEvent.change(screen.getByLabelText("Password"), {
        target: { value: "correct-horse" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith("/");
        expect(screen.getByLabelText("Email Address")).toHaveValue("");
        expect(screen.getByLabelText("Password")).toHaveValue("");
    });

    expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:9000/api/login",
        expect.objectContaining({
            method: "POST",
            headers: { "Content-type": "application/json" },
            body: JSON.stringify({
                EmailAddress: "asha@example.com",
                Password: "correct-horse"
            })
        })
    );
    expect(localStorage.getItem("userdata")).toBe(JSON.stringify("mock-jwt-token"));
    expect(context.setEmail).toHaveBeenCalledWith("asha@example.com");
    expect(context.setuid).toHaveBeenCalledWith("customer-42");
    expect(context.setutype).toHaveBeenCalledWith("User");
});

test("links registration to the existing Register route", () => {
    renderLogin();

    expect(screen.getByText("Don't have an account?")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Register" })).toHaveAttribute(
        "href",
        "/register"
    );
});
