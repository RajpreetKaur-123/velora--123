import { useState } from "react";
import { Link } from "react-router-dom";

export const Register = () => {
  const [FullName, setFullName] = useState("");
  const [EmailAddress, setEmailAddress] = useState("");
  const [Password, setPassword] = useState("");
  const [Confirmpassword, setConfirmpassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const CreateAccount = async (e) => {
    e.preventDefault();
    if (Password !== Confirmpassword) {
      alert("passwords do not match!");
      return;
    }

    const result = await fetch("http://localhost:9000/api/veloralogin", {
      method: "POST",
      body: JSON.stringify({
        FullName,
        EmailAddress,
        Password,
        Confirmpassword,

      }),
      headers: {
        "Content-type": "application/json"
      }
    })

    const res = await result.json()
    if (res.statuscode === 2) {
      alert("This email is already registered!");
      return;
    }

    if (res.statuscode === 1) {
      alert("Account created successfully!");
      setFullName("");
      setEmailAddress("");
      setPassword("");
      setConfirmpassword("");
    }
    else {
      alert("Account could not be created!")
    }
  }

  return (
    <main className="register-page">
      <section className="register-left" aria-label="Velora fashion">
        <div className="register-brand" aria-label="Velora">
          <span className="register-brand-mark">V.</span>
          <span className="register-brand-name">VELORA</span>
        </div>

        <div className="register-message">
          <p className="register-eyebrow">CONSIDERED STYLE, MADE PERSONAL</p>
          <h2>Your Style, Your Story.</h2>
          <p>Discover thoughtful pieces and make every day feel like your own.</p>
        </div>

        <p className="register-image-caption">THE VELORA EDIT <span>·</span> EVERYDAY ELEGANCE</p>
      </section>

      <section className="register-right">
        <div className="register-form-card">
          <div className="register-form-box">
            <p className="register-form-eyebrow">WELCOME TO VELORA</p>
            <h1>Create Your Account</h1>
            <p className="register-intro">Join Velora and discover your style.</p>

            <form onSubmit={CreateAccount}>
              <div className="register-field">
                <label htmlFor="register-full-name">Full Name</label>
                <input
                  id="register-full-name"
                  name="FullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={FullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="register-field">
                <label htmlFor="register-email-address">Email Address</label>
                <input
                  id="register-email-address"
                  name="EmailAddress"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                  value={EmailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                />
              </div>

              <div className="register-field">
                <label htmlFor="register-password">Password</label>
                <div className="register-password-field">
                  <input
                    id="register-password"
                    name="Password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Create a password"
                    value={Password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="register-password-toggle"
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

              <div className="register-field">
                <label htmlFor="register-confirm-password">Confirm Password</label>
                <div className="register-password-field">
                  <input
                    id="register-confirm-password"
                    name="Confirmpassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Confirm your password"
                    value={Confirmpassword}
                    onChange={(e) => setConfirmpassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="register-password-toggle"
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    aria-pressed={showConfirmPassword}
                    onClick={() => setShowConfirmPassword((isVisible) => !isVisible)}
                  >
                    <i
                      className={`fa-regular ${showConfirmPassword ? "fa-eye-slash" : "fa-eye"}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              <button type="submit" className="register-create-button">
                Create Account
              </button>
            </form>

            <p className="register-login">
              Already have an account? <Link to="/login">Login</Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};
