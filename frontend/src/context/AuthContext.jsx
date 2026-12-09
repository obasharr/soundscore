import {
    useState,
    useEffect
} from "react";

import api from "../services/api";

import { AuthContext } from "./useAuth";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadUser = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const response = await api.get("/auth/me");

                setUser(
                    response.data.user || response.data
                );
            } catch (error) {
                if (
                    error.response?.status === 401 ||
                    error.response?.status === 403
                ) {
                    localStorage.removeItem("token");
                }

                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        loadUser();
    }, []);

    const login = async (email, password) => {
        const response = await api.post("/auth/login", {
            email,
            password
        });

        const token = response.data.token;

        if (!token) {
            throw new Error("Login token was not returned.");
        }

        localStorage.setItem("token", token);

        try {
            const userResponse = await api.get("/auth/me");

            setUser(
                userResponse.data.user || userResponse.data
            );
        } catch (error) {
            localStorage.removeItem("token");
            setUser(null);
            throw error;
        }
    };

    const register = async (username, email, password) => {
        await api.post("/auth/register", {
            username,
            email,
            password
        });

        await login(email, password);
    };

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

