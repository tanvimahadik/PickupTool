import { useState, useEffect, useCallback } from "react";
import { fetchSheet, REFETCH_INTERVAL_MS, clearSheetCache } from "../api";
import "./Interviews.css";

function Interviews() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadFromSheet = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchSheet("Interviews");
      setInterviews(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load from Google Sheet");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFromSheet();
    const interval = setInterval(loadFromSheet, REFETCH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [loadFromSheet]);

  return (
    <div className="interviews-page">
      <h2>Interview Sessions</h2>
      <p className="subtitle" style={{ marginBottom: "16px" }}>Data from Google Sheet (refreshes every 30s).</p>
      {error && (
        <div style={{ background: "#fee2e2", border: "1px solid #ef4444", borderRadius: "8px", padding: "12px 16px", marginBottom: "16px" }}>
          <strong>Could not load data.</strong> {error}
          <button type="button" onClick={() => { clearSheetCache(); loadFromSheet(); }} style={{ marginLeft: "12px", padding: "6px 12px", cursor: "pointer" }}>Retry</button>
        </div>
      )}
      {loading && interviews.length === 0 && !error && <div style={{ padding: "24px", textAlign: "center" }}>Loading from Google Sheet…</div>}

      <table className="interviews-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Domain</th>
            <th>Time Slot</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>

        <tbody>
          {interviews.map((item, index) => (
            <tr key={index}>
              <td>{item.user}</td>
              <td>{item.domain}</td>
              <td>{item.time}</td>
              <td>
                <span className={`status ${item.status.toLowerCase().replace(" ", "-")}`}>
                  {item.status}
                </span>
              </td>
              <td>{item.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Interviews;
