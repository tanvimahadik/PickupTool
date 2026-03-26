import { useState, useEffect, useCallback } from "react";
import { fetchAllUsers, fetchUserReports, downloadReport } from "../api-mongo";
import "./Reports.css";

function Reports() {
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage] = useState(10);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  const categories = ["All", "Individual", "Coach", "Institute"];

  // Filter users
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || user.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Sort users
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    switch(sortBy) {
      case "name":
        return a.username.localeCompare(b.username);
      case "score":
        return (b.avgScore || 0) - (a.avgScore || 0);
      case "interviews":
        return (b.totalInterviews || 0) - (a.totalInterviews || 0);
      case "recent":
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      default:
        return 0;
    }
  });

  // Pagination
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = sortedUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(sortedUsers.length / usersPerPage);

  const handleViewDetails = (user) => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  return (
    <div className="reports-page">
      <div className="reports-header">
        <div>
          <h2>User Reports</h2>
          <p className="subtitle">View individual performance reports. Data from MongoDB (refreshes every 30s).</p>
        </div>
      </div>
      {error && (
        <div style={{ background: "#fee2e2", border: "1px solid #ef4444", borderRadius: "8px", padding: "12px 16px", marginBottom: "16px" }}>
          <strong>Could not load data.</strong> {error}
          <button type="button" onClick={() => { loadFromMongoDB(); }} style={{ marginLeft: "12px", padding: "6px 12px", cursor: "pointer" }}>Retry</button>
        </div>
      )}
      {loading && users.length === 0 && !error && <div style={{ padding: "24px", textAlign: "center" }}>Loading from MongoDB…</div>}

      {/* Search and Filters */}
      <div className="filters-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by username or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-controls">
          <select 
            className="filter-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.filter(c => c !== "All").map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select 
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="name">Sort by Name</option>
            <option value="score">Sort by Score</option>
            <option value="interviews">Sort by Interviews</option>
            <option value="recent">Sort by Recent</option>
          </select>
        </div>
      </div>

      {/* Users Table - Compact View */}
      <div className="table-container">
        <table className="users-compact-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Category</th>
              <th>Interviews</th>
              <th>Avg Score</th>
              <th>Plan</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {currentUsers.map(user => (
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
                <td className="text-center">{user.totalInterviews || 0}</td>
                <td className="text-center">
                  <span className={`score-badge ${(user.avgScore || 0) >= 80 ? 'high' : (user.avgScore || 0) >= 70 ? 'medium' : 'low'}`}>
                    {user.avgScore || 0}%
                  </span>
                </td>
                <td>
                  <span className={`plan-badge ${user.planType?.toLowerCase().replace(' ', '-') || 'free'}`}>
                    {user.planType || 'Free'}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${user.subscription === 'active' ? 'status-active' : 'status-inactive'}`}>
                    {user.subscription === 'active' ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <button 
                    className="view-details-btn"
                    onClick={() => handleViewDetails(user)}
                    title="View full report"
                  >
                    👁️ Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        {sortedUsers.length > usersPerPage && (
          <div className="pagination">
            <button 
              className="page-btn"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              ← Previous
            </button>
            <span className="page-info">
              Page {currentPage} of {totalPages}
            </span>
            <button 
              className="page-btn"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Next →
            </button>
          </div>
        )}
      </div>

      {/* Individual Report Modal */}
      {showUserModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowUserModal(false)}>
          <div className="report-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>{selectedUser.username}'s Detailed Report</h3>
                <p className="user-email">{selectedUser.email}</p>
              </div>
              <button className="close-btn" onClick={() => setShowUserModal(false)}>×</button>
            </div>

            <div className="modal-body">
              {/* Summary Cards */}
              <div className="user-summary">
                <div className="summary-card">
                  <span className="summary-label">Category</span>
                  <span className="summary-value">{selectedUser.category || 'Individual'}</span>
                </div>
                <div className="summary-card">
                  <span className="summary-label">Total Interviews</span>
                  <span className="summary-value">{selectedUser.totalInterviews || 0}</span>
                </div>
                <div className="summary-card">
                  <span className="summary-label">Average Score</span>
                  <span className="summary-value">{selectedUser.avgScore || 0}%</span>
                </div>
                <div className="summary-card">
                  <span className="summary-label">Plan</span>
                  <span className="summary-value">{selectedUser.planType || 'Free'}</span>
                </div>
              </div>

              {/* Subscription Info */}
              <div className="interview-history">
                <h4>Subscription Information</h4>
                <div className="subscription-info">
                  <div className="info-row">
                    <span className="info-label">Status:</span>
                    <span className="info-value">{selectedUser.subscription || 'free'}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Amount Paid:</span>
                    <span className="info-value">₹{selectedUser.amount || '0'}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Subscription Date:</span>
                    <span className="info-value">
                      {selectedUser.subscriptionDate ? new Date(selectedUser.subscriptionDate).toLocaleDateString() : '-'}
                    </span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Expiry Date:</span>
                    <span className="info-value">
                      {selectedUser.expiryDate ? new Date(selectedUser.expiryDate).toLocaleDateString() : '-'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Export Options */}
              <div className="report-actions">
                <button className="btn download-btn">
                  📥 Download PDF Report
                </button>
                <button className="btn print-btn">
                  🖨️ Print
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Reports;