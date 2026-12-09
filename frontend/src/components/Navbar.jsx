import {
    Link,
    NavLink,
    useNavigate
} from "react-router-dom";

import { AudioLines } from "lucide-react";

import { useAuth } from "../context/useAuth";

function Navbar() {
    const { user, loading, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    return (
        <nav className="navbar">
            <Link to="/" className="navbar-logo">
                <AudioLines size={28} />
                <span>SoundScore</span>
            </Link>

            <div className="navbar-links">
                <NavLink to="/">Home</NavLink>
                <NavLink to="/search">Search</NavLink>

                {!loading && (
                    user ? (
                        <>
                            <NavLink to="/profile">
                                {user.username || "Profile"}
                            </NavLink>

                            <button
                                className="primary-button"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login">
                                Login
                            </NavLink>

                            <Link
                                to="/register"
                                className="primary-button"
                            >
                                Sign Up
                            </Link>
                        </>
                    )
                )}
            </div>
        </nav>
    );
}

export default Navbar;