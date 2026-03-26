import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { fetchSheet } from "../api";
import "./Sidebar.css";

function Sidebar() {
  const location = useLocation();
  const [notificationCount, setNotificationCount] = useState(3);

  useEffect(() => {
    fetchSheet("AppConfig").then((data) => {
      const val = data?.find((c) => c.key === "notificationCount")?.value;
      if (val != null) setNotificationCount(Number(val) || 0);
    }).catch(() => {});
  }, []);

  return (
    <div className="sidebar">
      <h2 className="logo">Admin Panel</h2>

      <nav>
        <Link 
          to="/" 
          className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}
        >
          <span className="nav-icon">📊</span>
          Dashboard
        </Link>
        
        <Link 
          to="/users" 
          className={`nav-item ${location.pathname === '/users' ? 'active' : ''}`}
        >
          <span className="nav-icon">👥</span>
          Users
        </Link>
        
        <Link 
          to="/interviews" 
          className={`nav-item ${location.pathname === '/interviews' ? 'active' : ''}`}
        >
          <span className="nav-icon">🎥</span>
          Interviews
        </Link>
        
        <Link 
          to="/recordings" 
          className={`nav-item ${location.pathname === '/recordings' ? 'active' : ''}`}
        >
          <span className="nav-icon">📹</span>
          Recordings
        </Link>
        
        <Link 
          to="/reports" 
          className={`nav-item ${location.pathname === '/reports' ? 'active' : ''}`}
        >
          <span className="nav-icon">📊</span>
          Reports
        </Link>

        <Link 
          to="/notifications" 
          className={`nav-item ${location.pathname === '/notifications' ? 'active' : ''}`}
        >
          <span className="nav-icon">📧</span>
          Notifications
          {notificationCount > 0 && (
            <span className="notification-badge">{notificationCount}</span>
          )}
        </Link>

        <Link 
          to="/profile" 
          className={`nav-item ${location.pathname === '/profile' ? 'active' : ''}`}
        >
          <span className="nav-icon">👤</span>
          Admin Profile
        </Link>
        
        <Link 
          to="/pricing" 
          className={`nav-item pricing-link ${location.pathname === '/pricing' ? 'active' : ''}`}
        >
          <span className="nav-icon">💰</span>
          Pricing
        </Link>
        
        <Link 
          to="/logout" 
          className="nav-item logout"
        >
          <span className="nav-icon">🚪</span>
          Logout
        </Link>
      </nav>
    </div>
  );
}

export default Sidebar;