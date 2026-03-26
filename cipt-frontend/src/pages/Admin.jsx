import { useEffect, useState } from "react";

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    totalUsers: 0,
    todayUsers: 0,
    totalInterviews: 0,
    todayInterviews: 0,
    averageScore: 0,
    revenue: 0
  });

  useEffect(() => {
    loadUsers();
    loadStats();
  }, []);

  async function loadUsers() {
    try {
      setLoading(true);
      const res = await fetch("/admin/users", {
        credentials: 'include'
      });
      
      if (!res.ok) {
        throw new Error(`Failed to load users: ${res.status}`);
      }
      
      const users = await res.json();
      setUsers(users);
      setError("");
    } catch (err) {
      console.error("Error loading users:", err);
      setError(err.message);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }

  async function loadStats() {
    try {
      const res = await fetch("/admin/stats", {
        credentials: 'include'
      });
      
      if (!res.ok) {
        throw new Error(`Failed to load stats: ${res.status}`);
      }
      
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error("Error loading stats:", err);
    }
  }

  async function loadAnswers(username) {
    if (!username) return;
    try {
      const res = await fetch("/admin/answers/" + username, {
        credentials: 'include'
      });
      
      if (!res.ok) {
        throw new Error(`Failed to load answers: ${res.status}`);
      }
      
      const data = await res.json();
      setAnswers(data);
    } catch (err) {
      console.error("Error loading answers:", err);
      setAnswers([]);
    }
  }

  async function generateReportForUser(username, sessionId) {
    if (!username || !sessionId) {
      alert("Please select a user and session");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`/admin/generate-report/${username}/${sessionId}`, {
        method: 'POST',
        credentials: 'include'
      });

      if (!res.ok) {
        throw new Error(`Failed to generate report: ${res.status}`);
      }

      const data = await res.json();
      if (data.success) {
        alert(`Report generation started! Report ID: ${data.reportId}`);
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error("Error generating report:", err);
      alert("Failed to generate report");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      {/* INLINE CSS EXACT FROM HTML */}
      <style>{`
        body, html {
          margin: 0;
          padding: 0;
        }
        .login-page {
          background: #f8f8f8;
          min-height: 100vh;
          padding: 40px;
          font-family: Arial, sans-serif;
        }
        .container {
          max-width: 1200px;
          margin: auto;
          background: white;
          padding: 25px;
          border-radius: 10px;
          box-shadow: 0 0 10px rgba(0,0,0,0.1);
        }
        h2, h3 {
          text-align: center;
        }
        select, button {
          padding: 10px;
          margin-top: 10px;
          width: 100%;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }
        .stat-card {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 20px;
          border-radius: 10px;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .stat-card h4 {
          margin: 0 0 10px 0;
          font-size: 14px;
          opacity: 0.9;
        }
        .stat-card .value {
          font-size: 28px;
          font-weight: bold;
        }
        .stat-card .subtext {
          font-size: 12px;
          margin-top: 5px;
          opacity: 0.8;
        }
      `}</style>

      <div className="container">
        <h2>Admin Dashboard</h2>

        {/* Dashboard Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <h4>👥 Total Users</h4>
            <div className="value">{stats.totalUsers}</div>
            <div className="subtext">+{stats.todayUsers} today</div>
          </div>

          <div className="stat-card">
            <h4>🎥 Total Interviews</h4>
            <div className="value">{stats.totalInterviews}</div>
            <div className="subtext">{stats.todayInterviews} today</div>
          </div>

          <div className="stat-card">
            <h4>⭐ Average Score</h4>
            <div className="value">{stats.averageScore}%</div>
            <div className="subtext">↑ 3% from last week</div>
          </div>

          <div className="stat-card">
            <h4>💰 Revenue (MTD)</h4>
            <div className="value">₹{stats.revenue}</div>
            <div className="subtext">Month to date</div>
          </div>
        </div>

        {error && <div style={{ color: 'red', marginBottom: '10px' }}>❌ {error}</div>}

        <h3>All Registered Users ({users.length})</h3>
        <ul>
          {loading ? (
            <li>Loading users...</li>
          ) : users.length === 0 ? (
            <li>No users found</li>
          ) : (
            users.map((user, i) => (
              <li key={i}>
                {user.username} ({user.email})
              </li>
            ))
          )}
        </ul>

        <h3>User Answers</h3>
        <select
          value={selectedUser}
          onChange={(e) => {
            setSelectedUser(e.target.value);
            loadAnswers(e.target.value);
          }}
        >
          <option value="">-- Select a user --</option>
          {users.map((u, i) => (
            <option key={i} value={u.username}>
              {u.username}
            </option>
          ))}
        </select>

        <h3>Interview Sessions & Answers</h3>
        {answers.length === 0 ? (
          <p>No answers found</p>
        ) : (
          <div>
            {/* Group answers by sessionId */}
            {Array.from(new Set(answers.map(a => a.sessionId))).map((sessionId) => {
              const sessionAnswers = answers.filter(a => a.sessionId === sessionId);
              return (
                <div key={sessionId} style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ddd', borderRadius: '5px' }}>
                  <h4>Session: {sessionId}</h4>
                  <p><strong>Subject:</strong> {sessionAnswers[0]?.subjectName}</p>
                  <p><strong>Answers:</strong> {sessionAnswers.length}</p>
                  <button 
                    onClick={() => generateReportForUser(selectedUser, sessionId)}
                    disabled={loading}
                    style={{
                      padding: '10px 20px',
                      backgroundColor: '#667eea',
                      color: 'white',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      opacity: loading ? 0.5 : 1
                    }}
                  >
                    {loading ? 'Generating...' : '📄 Generate Report'}
                  </button>
                  <ol style={{ marginTop: '10px' }}>
                    {sessionAnswers.map((ans, i) => (
                      <li key={i}>
                        Q{ans.question}: {ans.answer.substring(0, 50)}... (Session:{" "}
                        {new Date(ans.timestamp).toLocaleString()})
                      </li>
                    ))}
                  </ol>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ marginTop: "20px" }}>
          <button onClick={() => (window.location.href = "/")}>
            Go to Homepage
          </button>
        </div>
      </div>
    </div>
  );
}
