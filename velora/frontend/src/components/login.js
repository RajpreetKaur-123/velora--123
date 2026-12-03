import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "./context";

export const Login = () => {
  const [EmailAddress, setEmailAddress] = useState("");
  const [Password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { setutype, setuid, setEmail } = useContext(UserContext);
  const Navigate = useNavigate();

  const LoginUser = async (e) => {
    e.preventDefault();
    const result = await fetch("http://localhost:9000/api/login", {
      method: "POST",
      body: JSON.stringify({ EmailAddress, Password }),
      headers: { "Content-type": "application/json" },
    });
    if (result) {
      const res = await result.json();
      if (res.statuscode === 1) {
        localStorage.setItem("userdata", JSON.stringify(res.jwtoken));

        setEmail(res.data.email);
        setuid(res.data.id);
        setutype(res.data.usertype);
        Navigate("/");
        setEmailAddress("");
        setPassword("");
      }
    }
  };

  return (
    <main className="login-page">
      <section className="login-image" aria-label="Velora fashion">
        <div className="login-image-brand" aria-label="Velora">
          <span className="login-image-brand-mark">V.</span>
          <span>VELORA</span>
        </div>
        <div className="login-image-text">
          <p className="login-image-eyebrow">CONSIDERED STYLE, MADE PERSONAL</p>
          <h2>Style that feels like you.</h2>
          <p>Thoughtful pieces for a wardrobe that is unmistakably yours.</p>
        </div>
        <p className="login-image-caption">THE VELORA EDIT <span>·</span> EVERYDAY ELEGANCE</p>
      </section>

      <section className="login-form-section">
        <div className="login-form-card">
          <div className="login-form">
            <p className="login-subtitle">WELCOME BACK</p>
            <h1>Welcome Back</h1>
            <p className="login-description">
              Sign in to continue your Velora shopping experience.
            </p>

            <form onSubmit={LoginUser}>
              <div className="login-field">
                <label htmlFor="login-email">Email Address</label>
                <input
                  id="login-email"
                  type="email"
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                  value={EmailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                />
              </div>

              <div className="login-field">
                <label htmlFor="login-password">Password</label>
                <div className="login-password-field">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    value={Password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="login-password-toggle"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((isVisible) => !isVisible)}
                  >
                    <i
                      className={`fa-regular ${showPassword ? "fa-eye-slash" : "fa-eye"}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              <div className="login-options">
                <label className="login-remember">
                  <input type="checkbox" />
                  <span>Remember me</span>
                </label>
                <a href="/forgot-password">Forgot Password?</a>
              </div>

              <button type="submit" className="login-button">
                Login
              </button>
            </form>

            <p className="signup-text">
              Don't have an account? <Link to="/register">Register</Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};


