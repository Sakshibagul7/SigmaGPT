import { useContext, useState } from "react";
import Mycontext from "./Mycontext.jsx";
import "./Auth.css";

function Auth() {
    const { login, register, theme, toggleTheme } = useContext(Mycontext);
    const [isSignup, setIsSignup] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (isSignup && !name.trim()) {
            setError("Please enter your name.");
            return;
        }
        if (!email.trim() || !password) {
            setError("Please enter both email and password.");
            return;
        }
        if (password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        setSubmitting(true);
        try {
            if (isSignup) {
                await register(name.trim(), email.trim(), password);
            } else {
                await login(email.trim(), password);
            }
        } catch (err) {
            setError(err.message || "Authentication failed.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page">
            <button
                type="button"
                className="auth-theme-toggle"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
                <i className={theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon"}></i>
                <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
            </button>

            <div className="auth-card">
                <div className="auth-header">
                    <img className="auth-logo" src="/chatgpt.svg" alt="SigmaGPT logo" />
                    <h1>{isSignup ? "Create your account" : "Welcome back to SigmaGPT"}</h1>
                    <p>
                        {isSignup
                            ? "Sign up to save your chat threads and preferences."
                            : "Log in to continue your conversations."}
                    </p>
                </div>

                {error && <div className="auth-error">{error}</div>}

                <form className="auth-form" onSubmit={handleSubmit}>
                    {isSignup && (
                        <div className="auth-field">
                            <label htmlFor="auth-name">Full Name</label>
                            <input
                                id="auth-name"
                                type="text"
                                placeholder="Sakshi Bagul"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                autoComplete="name"
                            />
                        </div>
                    )}

                    <div className="auth-field">
                        <label htmlFor="auth-email">Email Address</label>
                        <input
                            id="auth-email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="auth-password">Password</label>
                        <input
                            id="auth-password"
                            type="password"
                            placeholder="Minimum 6 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete={isSignup ? "new-password" : "current-password"}
                        />
                    </div>

                    <button type="submit" className="auth-submit" disabled={submitting}>
                        {submitting
                            ? "Please wait..."
                            : isSignup
                                ? "Sign Up"
                                : "Log In"}
                    </button>
                </form>

                <div className="auth-switch">
                    <span>
                        {isSignup ? "Already have an account?" : "Don't have an account?"}
                    </span>
                    <button
                        type="button"
                        onClick={() => {
                            setIsSignup((prev) => !prev);
                            setError("");
                        }}
                    >
                        {isSignup ? "Log in" : "Sign up"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Auth;
