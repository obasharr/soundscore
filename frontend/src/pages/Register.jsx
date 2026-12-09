import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/useAuth";

function Register() {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] =
        useState("");

    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");

        const normalizedUsername = username.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (normalizedUsername.length < 3 || normalizedUsername.length > 30) {
            setError("Username must be between 3 and 30 characters.");
            return;
        }

        if (normalizedEmail.length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            setError("Enter a valid email address (at most 254 characters).");
            return;
        }

        if (password.length < 8 || new TextEncoder().encode(password).length > 72) {
            setError("Password must be at least 8 characters and at most 72 bytes.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);

        try {
            await register(normalizedUsername, normalizedEmail, password);

            navigate("/", { replace: true });
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to create account."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page">
            <form
                className="auth-form"
                onSubmit={handleSubmit}
            >
                <h1>Create an Account</h1>

                <label htmlFor="username">Username</label>

                <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    minLength={3}
                    maxLength={30}
                    aria-describedby="username-help"
                    value={username}
                    onChange={(event) =>
                        setUsername(event.target.value)
                    }
                    required
                />

                <p id="username-help">Use 3 to 30 characters.</p>

                <label htmlFor="email">Email</label>

                <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    value={email}
                    onChange={(event) =>
                        setEmail(event.target.value)
                    }
                    required
                />

                <label htmlFor="password">Password</label>

                <input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={72}
                    aria-describedby="password-help"
                    value={password}
                    onChange={(event) =>
                        setPassword(event.target.value)
                    }
                    required
                />

                <p id="password-help">
                    Use at least 8 characters, up to 72 bytes. Emoji and
                    accented characters may count as multiple bytes.
                </p>

                <label htmlFor="confirmPassword">
                    Confirm Password
                </label>

                <input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) =>
                        setConfirmPassword(event.target.value)
                    }
                    required
                />

                {error && (
                    <p className="error-message">{error}</p>
                )}

                <button
                    type="submit"
                    className="primary-button"
                    disabled={submitting}
                >
                    {submitting
                        ? "Creating account..."
                        : "Sign Up"}
                </button>

                <p>
                    Already have an account?{" "}
                    <Link to="/login">Log in</Link>
                </p>
            </form>
        </div>
    );
}

export default Register;