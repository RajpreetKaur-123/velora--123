const API_BASE_URL = (
    process.env.REACT_APP_API_URL ||
    (process.env.NODE_ENV === "production"
        ? "https://velora-123.onrender.com"
        : "http://localhost:9000")
).replace(/\/$/, "");

const nativeFetch = window.fetch.bind(window);

window.fetch = (input, init) => {
    if (typeof input === "string" && input.startsWith("http://localhost:9000")) {
        input = `${API_BASE_URL}${input.slice("http://localhost:9000".length)}`;
    }
    return nativeFetch(input, init);
};
