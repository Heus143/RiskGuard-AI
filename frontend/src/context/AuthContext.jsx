
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../api";


const AuthContext = createContext(null);


export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);


  // ==============================
  // CHECK EXISTING AUTHENTICATION
  // ==============================

  useEffect(() => {
    let isMounted = true;

    const checkAuthentication = async () => {
      const token = localStorage.getItem("riskguard_token");

      if (!token) {
        if (isMounted) {
          setLoading(false);
        }
        return;
      }

      try {
        const response = await api.get("/auth/me");

        if (isMounted) {
          setUser(response.data);
        }
      } catch (error) {
        localStorage.removeItem("riskguard_token");

        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    checkAuthentication();

    return () => {
      isMounted = false;
    };
  }, []);


  // ==============================
  // LOGIN
  // ==============================

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", {
      email,
      password,
    });

    if (!data.access_token || !data.user) {
      throw new Error("Invalid login response from server");
    }

    localStorage.setItem(
      "riskguard_token",
      data.access_token
    );

    setUser(data.user);

    return data.user;
  };


  // ==============================
  // REGISTER
  // ==============================

  const register = async (
    name,
    email,
    password,
    country,
    phone
  ) => {
    await api.post("/auth/register", {
      name,
      email,
      password,
      country,
      phone,
    });

    return login(email, password);
  };


  // ==============================
  // LOGOUT
  // ==============================

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error(
        "Logout request failed:",
        error.response?.data?.detail || error.message
      );
    } finally {
      localStorage.removeItem("riskguard_token");
      setUser(null);
    }
  };


  // ==============================
  // AUTH CONTEXT PROVIDER
  // ==============================

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}


// ==============================
// CUSTOM AUTH HOOK
// ==============================

export const useAuth = () => useContext(AuthContext);
