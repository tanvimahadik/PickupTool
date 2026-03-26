import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { 
  fetchDashboardStats, 
  fetchRecentActivity, 
  fetchTopPerformers, 
  fetchDomainPerformance 
} from "../api-mongo";
import "./Dashboard.css";

const EMPTY_STATS = { 
  totalUsers: 0, 
  activeUsers: 0, 
  totalInterviews: 0, 
  completedInterviews: 0, 
  avgScore: 0, 
  totalRevenue: 0, 
  newUsersToday: 0, 
  interviewsToday: 0, 
  pendingReviews: 0, 
  subscriptions: 0 
};

function Dashboard() {
  const navigate = useNavigate();
  const [selectedPeriod, setSelectedPeriod] = useState("week");
  const [showWelcome, setShowWelcome] = useState(true);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [recentActivity, setRecentActivity] = useState([]);
  const [topPerformers, setTopPerformers] = useState([]);
  const [domainPerformance, setDomainPerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadFromMongoDB = useCallback(async () => {
    try {
      setError(null);
      console.log("📊 Dashboard: Loading data from MongoDB...");
      
      // Test backend connection first
      const { testBackendConnection } = await import("../api-mongo");
      const isConnected = await testBackendConnection();
      if (!isConnected) {
        throw new Error("Cannot connect to backend. Make sure the backend server is running on http://localhost:5000");
      }
      
      const [statsData, activityData, performersData, domainData] = await Promise.all([
        fetchDashboardStats(),
        fetchRecentActivity(),
        fetchTopPerformers(),
        fetchDomainPerformance(),
      ]);
      
      console.log("📊 Dashboard: Data received from MongoDB:");
      console.log("  - Stats:", statsData);
      console.log("  - Activity:", activityData);
      console.log("  - Performers:", performersData);
      console.log("  - Domains:", domainData);
      
      if (statsData) {
        console.log("✅ Setting stats:", statsData);
        setStats((s) => ({ ...EMPTY_STATS, ...statsData }));
      } else {
        console.warn("⚠️  No stats data received");
      }
      
      if (activityData?.length) setRecentActivity(activityData);
      else setRecentActivity([]);
      
      if (performersData?.length) setTopPerformers(performersData);
      else setTopPerformers([]);
      
      if (domainData?.length) setDomainPerformance(domainData);
      else setDomainPerformance([]);
    } catch (err) {
      console.error("❌ Dashboard: Error loading data:", err);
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

  return (
    <div className="dashboard">
      {/* MongoDB status */}
      {error && (
        <div style={{ background: "#fee2e2", border: "1px solid #ef4444", borderRadius: "8px", padding: "12px 16px", marginBottom: "16px" }}>
          <strong>Could not load data from MongoDB.</strong> {error}
          <button type="button" onClick={loadFromMongoDB} style={{ marginLeft: "12px", padding: "6px 12px", cursor: "pointer" }}>Retry</button>
        </div>
      )}
      {!error && (
        <div className="sheet-status-ok" style={{
          background: "#d1fae5", border: "1px solid #10b981", borderRadius: "8px", padding: "8px 16px", marginBottom: "16px", fontSize: "13px", display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <span>✓ Data from MongoDB (refreshes every 30 seconds)</span>
          <button type="button" onClick={loadFromMongoDB} style={{ padding: "4px 12px", cursor: "pointer" }}>Refresh now</button>
        </div>
      )}
      {loading && !stats?.totalUsers && !error && (
        <div style={{ padding: "24px", textAlign: "center" }}>Loading from MongoDB…</div>
      )}
      {/* Welcome Banner */}
      {showWelcome && (
        <div className="welcome-banner">
          <div className="welcome-content">
            <h2>Welcome back, Admin! 👋</h2>
            <p>Here's what's happening with your interview platform today</p>
          </div>
          <button className="close-banner" onClick={() => setShowWelcome(false)}>×</button>
        </div>
      )}

      {/* Period Selector */}
      <div className="dashboard-header">
        <h1>Dashboard Overview</h1>
        <div className="period-selector">
          <button 
            className={`period-btn ${selectedPeriod === 'day' ? 'active' : ''}`}
            onClick={() => setSelectedPeriod('day')}
          >
            Today
          </button>
          <button 
            className={`period-btn ${selectedPeriod === 'week' ? 'active' : ''}`}
            onClick={() => setSelectedPeriod('week')}
          >
            This Week
          </button>
          <button 
            className={`period-btn ${selectedPeriod === 'month' ? 'active' : ''}`}
            onClick={() => setSelectedPeriod('month')}
          >
            This Month
          </button>
          <button 
            className={`period-btn ${selectedPeriod === 'year' ? 'active' : ''}`}
            onClick={() => setSelectedPeriod('year')}
          >
            This Year
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card primary">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <span className="stat-label">Total Users</span>
            <span className="stat-value">{(stats.totalUsers ?? 0).toLocaleString()}</span>
            <span className="stat-trend positive">+{stats.newUsersToday} today</span>
          </div>
        </div>

        <div className="stat-card success">
          <div className="stat-icon">🎥</div>
          <div className="stat-content">
            <span className="stat-label">Total Interviews</span>
            <span className="stat-value">{(stats.totalInterviews ?? 0).toLocaleString()}</span>
            <span className="stat-trend positive">{stats.interviewsToday} today</span>
          </div>
        </div>

        <div className="stat-card warning">
          <div className="stat-icon">⭐</div>
          <div className="stat-content">
            <span className="stat-label">Average Score</span>
            <span className="stat-value">{stats.avgScore}%</span>
            <span className="stat-trend positive">↑ 3% from last week</span>
          </div>
        </div>

        <div className="stat-card info">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <span className="stat-label">Revenue (MTD)</span>
            <span className="stat-value">₹{(stats.totalRevenue ?? 0).toLocaleString()}</span>
            <span className="stat-trend positive">↑ 12% growth</span>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="charts-row">
        {/* Domain Performance Card */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>Domain Performance</h3>
            <button className="view-all-btn" onClick={() => navigate('/reports')}>
              View Details →
            </button>
          </div>
          <div className="chart-body">
            {domainPerformance.map((domain, index) => (
              <div key={index} className="domain-row">
                <div className="domain-info">
                  <span className="domain-name">{domain.domain}</span>
                  <span className="domain-stats">
                    {domain.interviews} interviews · {domain.avgScore}% avg
                  </span>
                </div>
                <div className="domain-trend">
                  <span className={`trend-badge ${(domain.trend || '').includes('+') ? 'positive' : 'negative'}`}>
                    {domain.trend ?? ''}
                  </span>
                </div>
                <div className="domain-progress">
                  <div 
                    className="progress-bar"
                    style={{ width: `${domain.avgScore}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats Card */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>Quick Statistics</h3>
          </div>
          <div className="quick-stats">
            <div className="quick-stat-item">
              <span className="quick-stat-label">Active Users</span>
              <span className="quick-stat-value">{stats.activeUsers}</span>
              <span className="quick-stat-percent">71% of total</span>
            </div>
            <div className="quick-stat-item">
              <span className="quick-stat-label">Completed Interviews</span>
              <span className="quick-stat-value">{stats.completedInterviews}</span>
              <span className="quick-stat-percent">84% completion rate</span>
            </div>
            <div className="quick-stat-item">
              <span className="quick-stat-label">Pending Reviews</span>
              <span className="quick-stat-value">{stats.pendingReviews ?? 24}</span>
              <span className="quick-stat-percent">Need attention</span>
            </div>
            <div className="quick-stat-item">
              <span className="quick-stat-label">Subscriptions</span>
              <span className="quick-stat-value">{stats.subscriptions ?? 892}</span>
              <span className="quick-stat-percent">active plans</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="bottom-row">
        {/* Top Performers */}
        <div className="card performers-card">
          <div className="card-header">
            <h3>🏆 Top Performers</h3>
            <button className="view-all-btn" onClick={() => navigate('/reports')}>
              View All →
            </button>
          </div>
          <div className="card-body">
            {topPerformers.map((performer, index) => (
              <div key={performer.id} className="performer-row">
                <div className="performer-rank">#{index + 1}</div>
                <div className="performer-info">
                  <span className="performer-name">{performer.name}</span>
                  <span className="performer-stats">{performer.interviews} interviews</span>
                </div>
                <div className="performer-score">
                  <span className="score-value">{performer.score}%</span>
                  <span className={`score-trend ${(performer.trend || '').includes('+') ? 'up' : 'down'}`}>
                    {performer.trend ?? ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card activity-card">
          <div className="card-header">
            <h3>🕐 Recent Activity</h3>
            <button className="view-all-btn" onClick={() => navigate('/reports')}>
              View All →
            </button>
          </div>
          <div className="card-body">
            {recentActivity.map(activity => (
              <div key={activity.id} className="activity-item">
                <div className="activity-avatar">
                  {activity.user.charAt(0)}
                </div>
                <div className="activity-content">
                  <div className="activity-text">
                    <span className="activity-user">{activity.user}</span>
                    <span className="activity-action">{activity.action}</span>
                  </div>
                  <div className="activity-footer">
                    <span className="activity-time">{activity.time}</span>
                    {activity.score && (
                      <span className={`activity-score ${activity.score >= 80 ? 'high' : 'medium'}`}>
                        Score: {activity.score}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card actions-card">
          <div className="card-header">
            <h3>⚡ Quick Actions</h3>
          </div>
          <div className="card-body">
            <button 
              className="action-btn"
              onClick={() => navigate('/reports')}
            >
              <span className="action-icon">📊</span>
              Generate Reports
            </button>
            
            <button 
              className="action-btn"
              onClick={() => navigate('/notifications')}
            >
              <span className="action-icon">📧</span>
              Send Notifications
            </button>
            
            <button 
              className="action-btn"
              onClick={() => navigate('/recordings')}
            >
              <span className="action-icon">🎥</span>
              Review Recordings
            </button>
            
            <button 
              className="action-btn"
              onClick={() => navigate('/users')}
            >
              <span className="action-icon">👥</span>
              Manage Users
            </button>
            
            <button 
              className="action-btn"
              onClick={() => navigate('/pricing')}
            >
              <span className="action-icon">💰</span>
              View Pricing
            </button>
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <div className="dashboard-footer">
        <p>Last updated: {new Date().toLocaleString()}</p>
      </div>
    </div>
  );
}

export default Dashboard;