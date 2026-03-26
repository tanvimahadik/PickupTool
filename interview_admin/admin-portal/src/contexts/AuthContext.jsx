import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if ADMIN is already logged in (from localStorage)
    // Use ADMIN-specific keys to avoid mixing with regular users
    const adminAuthStatus = localStorage.getItem("adminIsAuthenticated");
    const savedAdminUser = localStorage.getItem("adminUser");
    
    if (adminAuthStatus === "true" && savedAdminUser) {
      try {
        const parsedUser = JSON.parse(savedAdminUser);
        setIsAuthenticated(true);
        setUser(parsedUser);
        console.log("✅ Admin restored from localStorage:", parsedUser.username);
      } catch (error) {
        console.error("❌ Error parsing admin user data:", error);
        localStorage.removeItem("adminIsAuthenticated");
        localStorage.removeItem("adminUser");
      }
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
    // Use ADMIN-specific keys
    localStorage.setItem("adminIsAuthenticated", "true");
    localStorage.setItem("adminUser", JSON.stringify(userData));
    console.log("✅ Admin logged in and saved:", userData.username);
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    // Clear ADMIN-specific keys
    localStorage.removeItem("adminIsAuthenticated");
    localStorage.removeItem("adminUser");
    console.log("✅ Admin logged out");
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
