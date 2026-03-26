import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!username || !password) {
      alert("Please enter both username and password");
      return;
    }
    
    setLoading(true);
    
    try {
      console.log("🔐 Admin login attempt for:", username);
      
      const res = await fetch("http://localhost:5000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username,
          password: password,
        }),
        credentials: 'include'
      });
      
      const data = await res.json();
      console.log("🔧 Login response:", data);
      console.log("🔧 User role:", data.userRole);
      console.log("🔧 Success:", data.success);
      
      if (data.success) {
        console.log("✅ Login successful");
        
        if (data.userRole === 'admin') {
          console.log("✅ Admin user detected, redirecting to admin portal");
          console.log("🔧 Redirecting to: http://localhost:5173?authenticated=true");
          
          // Add a small delay to ensure session is saved
          setTimeout(() => {
            window.location.href = "http://localhost:5173?authenticated=true";
          }, 500);
        } else {
          console.log("❌ User is not admin, role:", data.userRole);
          alert("This is an admin login page. Please use the regular login for user accounts.");
        }
      } else {
        console.log("❌ Login failed:", data.error);
        alert(data.error || "Invalid admin credentials");
      }
    } catch (err) {
      console.error("❌ Admin login failed:", err);
      alert("Login failed. Could not reach server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        :root {
          --accent1: #e74c3c;
          --accent2: #c0392b;
        }

        body, html, #root {
          height: 100%;
          margin: 0;
          font-family: "Segoe UI", sans-serif;
          background: linear-gradient(135deg, var(--accent1), var(--accent2));
          overflow: hidden;
        }

        .admin-login-page {
          height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }

        .admin-login-box {
          width: 420px;
          background: rgba(255,255,255,0.97);
          border-radius: 25px;
          padding: 40px;
          box-shadow: 0 22px 50px rgba(0,0,0,0.28);
        }

        h2 {
          margin-bottom: 10px;
          font-size: 28px;
          color: #e74c3c;
          text-align: center;
        }

        .sub {
          margin-top: 0;
          margin-bottom: 30px;
          font-size: 15px;
          color: #444;
          text-align: center;
        }

        .field, .btn {
          width: 100%;
          box-sizing: border-box;
        }

        .field {
          padding: 12px 16px;
          margin-bottom: 15px;
          font-size: 16px;
          border-radius: 10px;
          border: 1px solid #ddd;
          background: #fff;
          outline: none;
          color: #333;
          transition: all 0.3s;
        }

        .field:focus {
          border-color: var(--accent1);
          box-shadow: 0 0 0 2px rgba(231, 76, 60, 0.2);
        }

        .btn {
          padding: 14px;
          border: none;
          border-radius: 14px;
          background: linear-gradient(135deg, var(--accent1), var(--accent2));
          color: white;
          font-size: 17px;
          font-weight: 600;
          cursor: pointer;
          margin-top: 10px;
          transition: all 0.3s;
        }

        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          background: #cccccc;
        }

        .btn:not(:disabled):hover {
          opacity: 0.9;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(231, 76, 60, 0.3);
        }

        .back-link {
          text-align: center;
          margin-top: 20px;
          font-size: 15px;
          color: #333;
        }

        .back-link a {
          color: var(--accent1);
          cursor: pointer;
          font-weight: 700;
          text-decoration: none;
        }

        .back-link a:hover {
          text-decoration: underline;
        }

        .admin-badge {
          background: linear-gradient(135deg, var(--accent1), var(--accent2));
          color: white;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 600;
          display: inline-block;
          margin-bottom: 20px;
        }
      `}</style>

      <div className="admin-login-page">
        <div className="admin-login-box">
          <div style={{ textAlign: 'center' }}>
            <span className="admin-badge">🔐 ADMIN ACCESS</span>
          </div>
          
          <h2>Admin Login</h2>
          <p className="sub">Authorized personnel only</p>

          <form onSubmit={handleLogin}>
            <input
              className="field"
              type="text"
              placeholder="Admin Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              autoFocus
            />
            
            <input
              className="field"
              type="password"
              placeholder="Admin Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />

            <button 
              type="submit"
              className="btn"
              disabled={loading || !username || !password}
            >
              {loading ? "Logging in..." : "Login as Admin"}
            </button>
          </form>

          <p className="back-link">
            <a onClick={() => navigate('/')}>← Back to Home</a>
          </p>
        </div>
      </div>
    </>
  );
}
