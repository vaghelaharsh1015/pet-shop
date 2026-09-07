import React, { createContext, useContext, useState, useEffect } from "react";
import { authAPI } from "./services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("petshop_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("petshop_token") || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem("petshop_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("petshop_user");
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      localStorage.setItem("petshop_token", token);
    } else {
      localStorage.removeItem("petshop_token");
    }
  }, [token]);

  // Load current user profile from server if token exists
  useEffect(() => {
    if (token) {
      authAPI
        .getProfile()
        .then((res) => {
          if (res?.data) {
            setUser(res.data);
          }
        })
        .catch(() => {
          // Token expired or invalid
          setToken(null);
          setUser(null);
        });
    }
  }, [token]);

  const register = async (userData) => {
    try {
      setLoading(true);
      const res = await authAPI.register(userData);
      if (res?.data && res?.token) {
        setToken(res.token);
        setUser(res.data);
        return { success: true, data: res.data };
      }
      return { success: false, message: res?.message || "Registration failed" };
    } catch (err) {
      return { success: false, message: err.message || "Registration failed" };
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials) => {
    try {
      setLoading(true);
      const res = await authAPI.login(credentials);
      if (res?.data && res?.token) {
        setToken(res.token);
        setUser(res.data);
        return { success: true, data: res.data };
      }
      return { success: false, message: res?.message || "Invalid credentials" };
    } catch (err) {
      return { success: false, message: err.message || "Login failed" };
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const res = await authAPI.updateProfile(profileData);
      if (res?.data) {
        setUser(res.data);
        return { success: true, data: res.data };
      }
      return { success: false, message: res?.message || "Update failed" };
    } catch (err) {
      return { success: false, message: err.message || "Update failed" };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch {
      // Ignore network errors on logout
    }
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        register,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);