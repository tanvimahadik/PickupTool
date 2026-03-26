import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import "./Header.css";

function Header() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/admin-login");
  };

  return (
    <div className="header">
      <h1>Welcome, Admin</h1>
      <div className="header-right">
        <span>{new Date().toLocaleDateString()}</span>
        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </div>
    </div>
  );
}

export default Header;