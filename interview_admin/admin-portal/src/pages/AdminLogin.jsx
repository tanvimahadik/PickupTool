import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { API_BASE } from "../api";
import "./AdminLogin.css";

const ADMINS = [
  { email: "aditideo624@gmail.com" },
  { email: "redijsrushti95@gmail.com" },
  { email: "tanvimahadik77@gmail.com" },
  { email: "nikitapandey0212@gmail.com" },
  { email: "pranitakadam2308@gmail.com" },
];

function AdminLogin() {
  const [step, setStep] = useState("method"); // "method" | "email" | "otp" | "password"
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [infoMessage, setInfoMessage] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  // Check if coming from main app with authenticated session
  useEffect(() => {
    console.log("🔧 AdminLogin mounted");
    console.log("🔧 Location search:", location.search);
    
    const params = new URLSearchParams(location.search);
    const isAuthenticated = params.get("authenticated");
    
    console.log("🔧 Authenticated param:", isAuthenticated);
    
    if (isAuthenticated === "true") {
      console.log("✅ Authenticated from main app, logging in directly");
      login();
      console.log("✅ Login called, navigating to /");
      navigate("/", { replace: true });
    }
  }, []);

  const findAdminByEmail = (value) => {
    const trimmed = value.trim().toLowerCase();
    return ADMINS.find((admin) => admin.email.toLowerCase() === trimmed);
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    if (!username || !password) {
      setError("Please enter username and password");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Portal": "true"
        },
        body: JSON.stringify({ username, password }),
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Invalid credentials. Please try again.");
        return;
      }

      // Set authentication state with user data
      login({
        username: username,
        role: data.role || "admin",
        email: data.email || ""
      });
      navigate("/");
    } catch (err) {
      console.error(err);
      setError("Unable to contact the server. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    const admin = findAdminByEmail(email);
    if (!admin) {
      setError("This email is not registered as an admin.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/api/auth/request-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Portal": "true"
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Failed to send OTP. Please try again.");
        return;
      }

      setStep("otp");
      setInfoMessage("OTP has been sent to your email address.");
    } catch (err) {
      console.error(err);
      setError("Unable to contact the server. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    if (!otp || otp.length !== 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/api/auth/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Portal": "true"
        },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Invalid OTP. Please try again.");
        return;
      }

      // Set authentication state with user data
      login({
        username: email.split("@")[0],
        role: data.role || "admin",
        email: email
      });
      navigate("/");
    } catch (err) {
      console.error(err);
      setError("Unable to contact the server. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleBackToMethod = () => {
    setStep("method");
    setEmail("");
    setOtp("");
    setUsername("");
    setPassword("");
    setError("");
    setInfoMessage("");
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h2>Admin Login</h2>
        <p className="subtitle">Interview Platform – Admin Panel</p>

        {step === "method" && (
          <div className="login-methods">
            <button 
              className="method-btn"
              onClick={() => setStep("password")}
            >
              🔐 Login with Username & Password
            </button>
            <button 
              className="method-btn"
              onClick={() => setStep("email")}
            >
              📧 Login with Email OTP
            </button>
          </div>
        )}

        {step === "password" && (
          <form onSubmit={handlePasswordLogin}>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && <p className="error-text">{error}</p>}
            {infoMessage && <p className="info-text">{infoMessage}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>

            <button
              type="button"
              className="secondary-button"
              onClick={handleBackToMethod}
            >
              Back
            </button>
          </form>
        )}

        {step === "email" && (
          <form onSubmit={handleEmailSubmit}>
            <input
              type="email"
              placeholder="Admin Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {error && <p className="error-text">{error}</p>}
            {infoMessage && <p className="info-text">{infoMessage}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>

            <button
              type="button"
              className="secondary-button"
              onClick={handleBackToMethod}
            >
              Back
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleOtpSubmit}>
            <input
              type="text"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              required
            />

            {error && <p className="error-text">{error}</p>}
            {infoMessage && <p className="info-text">{infoMessage}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Verifying..." : "Verify & Login"}
            </button>

            <button
              type="button"
              className="secondary-button"
              onClick={handleBackToMethod}
            >
              Back
            </button>
          </form>
        )}

        <p className="footer-text">Authorized personnel only</p>
      </div>
    </div>
  );
}

export default AdminLogin;
