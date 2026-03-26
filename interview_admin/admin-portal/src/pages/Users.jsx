import { useEffect, useState, useCallback } from "react";
import { fetchAllUsers, fetchUserReports, downloadReport } from "../api-mongo";
import "./Users.css";

function Users() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Calculate days until expiry
  const getDaysUntilExpiry = (expiryDate) => {
    if (!expiryDate) return null;
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Get status badge class
  const getStatusBadge = (expiryDate) => {
    const daysLeft = getDaysUntilExpiry(expiryDate);
    if (daysLeft === null) return "status-inactive";
    if (daysLeft < 0) return "status-expired";
    if (daysLeft < 7) return "status-expiring";
    return "status-active";
  };

  // Get status text
  const getStatusText = (expiryDate) => {
    const daysLeft = getDaysUntilExpiry(expiryDate);
    if (daysLeft === null) return "Inactive";
    if (daysLeft < 0) return "Expired";
    if (daysLeft < 7) return `${daysLeft} days left`;
    return "Active";
  };

  // Handle view user details
  const handleViewUser = (user) => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  const loadFromMongoDB = useCallback(async () => {
    try {
      setError(null);
      const usersData = await fetchAllUsers();
      setUsers(usersData?.length ? usersData : []);
    } catch (err) {
      setError(err.message || "Failed to load from MongoDB");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFromMongoDB();
    const interval = setInterval(loadFromMongoDB, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [loadFromMongoDB]);

  // Filter users
  useEffect(() => {
    let filtered = [...users];

    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.phone && user.phone.includes(searchTerm))
      );
    }

    if (categoryFilter !== "all") {
      filtered = filtered.filter(user => user.category === categoryFilter);
    }

    if (planFilter !== "all") {
      filtered = filtered.filter(user => user.planType === planFilter);
    }

    setFilteredUsers(filtered);
  }, [searchTerm, categoryFilter, planFilter, users]);

  // Get unique values for filters
  const categories = [...new Set(users.map(u => u.category).filter(Boolean))];
  const planTypes = [...new Set(users.map(u => u.planType).filter(Boolean))];

  return (
    <div className="users-page">
      <div className="users-header">
        <h2>User Management</h2>
        <p className="subtitle">View and manage users. Data from MongoDB (refreshes every 30s).</p>
      </div>
      {error && (
        <div style={{ background: "#fee2e2", border: "1px solid #ef4444", borderRadius: "8px", padding: "12px 16px", marginBottom: "16px" }}>
          <strong>Could not load data.</strong> {error}
          <button type="button" onClick={() => { loadFromMongoDB(); }} style={{ marginLeft: "12px", padding: "6px 12px", cursor: "pointer" }}>Retry</button>
        </div>
      )}
      {loading && users.length === 0 && !error && (
        <div style={{ padding: "24px", textAlign: "center" }}>Loading from MongoDB…</div>
      )}

      {/* Stats Cards */}
      <div className="stats-container">
        <div className="stat-card">
          <span className="stat-label">Total Users</span>
          <span className="stat-value">{users.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Active Subscriptions</span>
          <span className="stat-value">{users.filter(u => getDaysUntilExpiry(u.expiryDate) > 0).length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Expiring Soon</span>
          <span className="stat-value warning">{users.filter(u => {
            const days = getDaysUntilExpiry(u.expiryDate);
            return days !== null && days < 7 && days > 0;
          }).length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Revenue</span>
          <span className="stat-value">₹{users.reduce((sum, u) => sum + (parseInt(u.amount) || 0), 0).toLocaleString()}</span>
        </div>
      </div>

      {/* Filters Section */}
      <div className="filters-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-controls">
          <select 
            className="filter-select" 
            value={categoryFilter} 
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select 
            className="filter-select" 
            value={planFilter} 
            onChange={(e) => setPlanFilter(e.target.value)}
          >
            <option value="all">All Plans</option>
            {planTypes.map(plan => (
              <option key={plan} value={plan}>{plan}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Category</th>
              <th>Plan</th>
              <th>Amount</th>
              <th>Interviews</th>
              <th>Avg Score</th>
              <th>Subscription Date</th>
              <th>Expiry Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map((user) => {
              const daysLeft = getDaysUntilExpiry(user.expiryDate);
              const statusClass = getStatusBadge(user.expiryDate);
              const statusText = getStatusText(user.expiryDate);

              return (
                <tr key={user._id}>
                  <td>
                    <div className="user-name">{user.username}</div>
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`category-badge ${user.category?.toLowerCase() || 'individual'}`}>
                      {user.category || 'Individual'}
                    </span>
                  </td>
                  <td>
                    <span className={`plan-badge ${user.planType?.toLowerCase().replace(' ', '-') || 'free'}`}>
                      {user.planType || 'Free'}
                    </span>
                  </td>
                  <td>₹{user.amount || '0'}</td>
                  <td className="text-center">{user.totalInterviews || 0}</td>
                  <td className="text-center">
                    <span className={`score-badge ${(user.avgScore || 0) >= 80 ? 'high' : (user.avgScore || 0) >= 70 ? 'medium' : 'low'}`}>
                      {user.avgScore || 0}%
                    </span>
                  </td>
                  <td>{user.subscriptionDate ? new Date(user.subscriptionDate).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                  }) : '-'}</td>
                  <td>
                    <div className="expiry-date">
                      {user.expiryDate ? new Date(user.expiryDate).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      }) : '-'}
                      {daysLeft !== null && daysLeft < 7 && daysLeft > 0 && (
                        <span className="days-left">{daysLeft} days left</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${statusClass}`}>
                      {statusText}
                    </span>
                  </td>
                  <td>
                    <button 
                      className="action-btn view-btn" 
                      title="View Details"
                      onClick={() => handleViewUser(user)}
                    >
                      👁️ View
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredUsers.length === 0 && (
          <div className="no-users">
            <p>No users found matching your criteria</p>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      {showUserModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowUserModal(false)}>
          <div className="user-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>User Details</h3>
              <button className="close-btn" onClick={() => setShowUserModal(false)}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="user-detail-section">
                <h4>Personal Information</h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="detail-label">Username:</span>
                    <span className="detail-value">{selectedUser.username}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Email:</span>
                    <span className="detail-value">{selectedUser.email}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Phone:</span>
                    <span className="detail-value">{selectedUser.phone || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Category:</span>
                    <span className="detail-value">{selectedUser.category || 'Individual'}</span>
                  </div>
                </div>
              </div>

              <div className="user-detail-section">
                <h4>Subscription Details</h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="detail-label">Plan Type:</span>
                    <span className="detail-value">{selectedUser.planType || 'Free'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Amount Paid:</span>
                    <span className="detail-value">₹{selectedUser.amount || '0'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Payment ID:</span>
                    <span className="detail-value">{selectedUser.paymentId || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Subscription Status:</span>
                    <span className="detail-value">{selectedUser.subscription || 'free'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Subscription Date:</span>
                    <span className="detail-value">
                      {selectedUser.subscriptionDate ? new Date(selectedUser.subscriptionDate).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric'
                      }) : '-'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Expiry Date:</span>
                    <span className="detail-value">
                      {selectedUser.expiryDate ? new Date(selectedUser.expiryDate).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric'
                      }) : '-'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Status:</span>
                    <span className={`status-badge ${getStatusBadge(selectedUser.expiryDate)}`}>
                      {getStatusText(selectedUser.expiryDate)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="user-detail-section">
                <h4>Interview Statistics</h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="detail-label">Total Interviews:</span>
                    <span className="detail-value">{selectedUser.totalInterviews || 0}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Average Score:</span>
                    <span className="detail-value">{selectedUser.avgScore || 0}%</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Days Until Expiry:</span>
                    <span className="detail-value">{getDaysUntilExpiry(selectedUser.expiryDate) || '-'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="close-modal-btn" onClick={() => setShowUserModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;