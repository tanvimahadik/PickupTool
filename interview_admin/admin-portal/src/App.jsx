import Registration from "./pages/Registration";
import AdminLogin from "./pages/AdminLogin";
import { Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Interviews from "./pages/Interviews";
import Recordings from "./pages/Recordings";
import Reports from "./pages/Reports";
import PricingPage from "./pages/PricingPage";
import AdminProfile from "./pages/AdminProfile";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./contexts/AuthContext";
import "./App.css";
import Notifications from "./pages/Notifications";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

function App() {
  const { isAuthenticated, login, loading } = useAuth();
  const location = useLocation();

  // Check for authenticated parameter on app load
  useEffect(() => {
    console.log("🔧 App mounted, checking for authenticated param");
    console.log("🔧 Location search:", location.search);
    
    const params = new URLSearchParams(location.search);
    const isAuth = params.get("authenticated");
    
    // Don't call login() without parameters - it will cause errors
    // The AuthContext already handles restoration from localStorage
    if (isAuth === "true" && !isAuthenticated) {
      console.log("✅ Found authenticated param");
      // User data should already be restored from localStorage by AuthContext
    }
  }, []);

  // Wait for auth context to load from localStorage
  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  // If not authenticated, show only login page
  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="*" element={<Navigate to="/admin-login" replace />} />
      </Routes>
    );
  }

  // If authenticated, show full app with sidebar and header
  return (
    <div className="app-container">
      <Sidebar />
      
      <div className="main-content">
        <Header />
        
        <div className="content-area">
          <Routes>
            <Route path="/register" element={<Registration />} />
            <Route path="/admin-login" element={<Navigate to="/" replace />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <ProtectedRoute>
                  <Users />
                </ProtectedRoute>
              }
            />
            <Route
              path="/interviews"
              element={
                <ProtectedRoute>
                  <Interviews />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recordings"
              element={
                <ProtectedRoute>
                  <Recordings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <Reports />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pricing"
              element={
                <ProtectedRoute>
                  <PricingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <Notifications />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <AdminProfile />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </div>
    </div>
  );
}

export default App;