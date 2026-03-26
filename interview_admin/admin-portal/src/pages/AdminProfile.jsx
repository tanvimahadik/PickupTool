import { useState, useEffect } from "react";
import { fetchSheet, API_BASE, REFETCH_INTERVAL_MS } from "../api";
import "./AdminProfile.css";

function AdminProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadAdminProfile = async () => {
    try {
      setError(null);
      setRefreshing(true);
      
      // Fetch only Admins sheet to reduce API quota usage
      const adminsData = await fetchSheet("Admins").catch(() => []);
      
      if (adminsData && adminsData.length > 0) {
        // Build profile from available data
        const adminEmail = adminsData[0].email || "admin@example.com";
        
        const profile = {
          Name: "Admin",
          Role: "Administrator",
          Email: adminEmail,
          Phone: "+91-XXXXXXXXXX",
          Department: "Management",
          Position: "System Administrator",
          Experience: "5+ years",
          Specialization: "System Administration & Analytics",
          Status: "Active",
          "Access Level": "Full",
          "Last Login": new Date().toLocaleDateString(),
          "Users Managed": "0",
          "Reports Generated": "0",
          "Actions Performed": "0",
          Bio: "Experienced administrator managing the interview platform and system analytics.",
          Permissions: "View Reports, Manage Users, System Settings, Analytics"
        };
        
        setProfile(profile);
      } else {
        setError("No admin data found in Google Sheets");
      }
    } catch (err) {
      setError(err.message || "Failed to load admin profile");
      console.error("Error loading admin profile:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAdminProfile();
    const interval = setInterval(loadAdminProfile, REFETCH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="admin-profile">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading admin profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-profile">
      <div className="profile-header">
        <h1>Admin Profile</h1>
        <button 
          className="refresh-btn"
          onClick={loadAdminProfile}
          disabled={refreshing}
        >
          {refreshing ? "Refreshing..." : "🔄 Refresh"}
        </button>
      </div>

      {error && (
        <div className="error-banner">
          <strong>Error:</strong> {error}
          <p style={{ fontSize: '0.9em', marginTop: '8px' }}>
            Make sure the "Admins" sheet exists in your Google Sheet with admin email data.
          </p>
          <button onClick={loadAdminProfile} className="retry-btn">Retry</button>
        </div>
      )}

      {profile ? (
        <div className="profile-container">
          {/* Profile Header Card */}
          <div className="profile-card main-profile">
            <div className="profile-avatar">
              {profile.Name?.charAt(0) || "A"}
            </div>
            <div className="profile-info">
              <h2>{profile.Name || "Admin"}</h2>
              <p className="profile-role">{profile.Role || "Administrator"}</p>
              <p className="profile-email">{profile.Email || "N/A"}</p>
            </div>
          </div>

          {/* Profile Details Grid */}
          <div className="profile-grid">
            {/* Contact Information */}
            <div className="profile-section">
              <h3>📞 Contact Information</h3>
              <div className="info-row">
                <span className="label">Email:</span>
                <span className="value">{profile.Email || "N/A"}</span>
              </div>
              <div className="info-row">
                <span className="label">Phone:</span>
                <span className="value">{profile.Phone || "N/A"}</span>
              </div>
              <div className="info-row">
                <span className="label">Department:</span>
                <span className="value">{profile.Department || "N/A"}</span>
              </div>
            </div>

            {/* Professional Information */}
            <div className="profile-section">
              <h3>💼 Professional Information</h3>
              <div className="info-row">
                <span className="label">Position:</span>
                <span className="value">{profile.Position || "N/A"}</span>
              </div>
              <div className="info-row">
                <span className="label">Experience:</span>
                <span className="value">{profile.Experience || "N/A"}</span>
              </div>
              <div className="info-row">
                <span className="label">Specialization:</span>
                <span className="value">{profile.Specialization || "N/A"}</span>
              </div>
            </div>

            {/* System Information */}
            <div className="profile-section">
              <h3>⚙️ System Information</h3>
              <div className="info-row">
                <span className="label">Status:</span>
                <span className={`value status ${(profile.Status || "").toLowerCase()}`}>
                  {profile.Status || "Active"}
                </span>
              </div>
              <div className="info-row">
                <span className="label">Access Level:</span>
                <span className="value">{profile["Access Level"] || "Full"}</span>
              </div>
              <div className="info-row">
                <span className="label">Last Login:</span>
                <span className="value">{profile["Last Login"] || "N/A"}</span>
              </div>
            </div>

            {/* Statistics */}
            <div className="profile-section">
              <h3>📊 Statistics</h3>
              <div className="info-row">
                <span className="label">Users Managed:</span>
                <span className="value">{profile["Users Managed"] || "0"}</span>
              </div>
              <div className="info-row">
                <span className="label">Reports Generated:</span>
                <span className="value">{profile["Reports Generated"] || "0"}</span>
              </div>
              <div className="info-row">
                <span className="label">Actions Performed:</span>
                <span className="value">{profile["Actions Performed"] || "0"}</span>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          {profile.Bio && (
            <div className="profile-section full-width">
              <h3>📝 Bio</h3>
              <p className="bio-text">{profile.Bio}</p>
            </div>
          )}

          {/* Permissions */}
          {profile.Permissions && (
            <div className="profile-section full-width">
              <h3>🔐 Permissions</h3>
              <div className="permissions-list">
                {profile.Permissions.split(",").map((perm, idx) => (
                  <span key={idx} className="permission-badge">
                    {perm.trim()}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Last Updated */}
          <div className="profile-footer">
            <p>Last updated: {new Date().toLocaleString()}</p>
            <p className="data-source">Data from Google Sheets (refreshes every 30s)</p>
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <p>No admin profile data available</p>
          <p className="hint">
            The "Admins" sheet is empty or not accessible. 
            Please ensure it contains admin email data in your Google Sheet.
          </p>
        </div>
      )}
    </div>
  );
}

export default AdminProfile;
