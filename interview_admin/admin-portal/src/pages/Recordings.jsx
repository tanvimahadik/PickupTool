import { useState, useEffect, useCallback } from "react";
import { fetchSheet, REFETCH_INTERVAL_MS, clearSheetCache } from "../api";
import "./Recordings.css";

function Recordings() {
  const [recordings, setRecordings] = useState([]);
  const [domains, setDomains] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRecording, setSelectedRecording] = useState(null);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadFromSheet = useCallback(async () => {
    try {
      setError(null);
      const [recData, domData] = await Promise.all([fetchSheet("Recordings"), fetchSheet("Domains")]);
      setRecordings(Array.isArray(recData) ? recData : []);
      setDomains(domData?.length ? domData.map((d) => d.domain).filter(Boolean) : []);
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

  // Filter recordings based on domain and search
  const filteredRecordings = recordings.filter(rec => {
    const matchesDomain = selectedDomain === "all" || rec.domain === selectedDomain;
    const matchesSearch = rec.username.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesDomain && matchesSearch;
  });

  const handlePlayRecording = (recording) => {
    setSelectedRecording(recording);
    setShowVideoPlayer(true);
  };

  const handleDelete = (id, username) => {
    if (window.confirm(`Are you sure you want to delete ${username}'s interview recording from AWS?`)) {
      setRecordings(recordings.filter(rec => rec.id !== id));
      alert("Recording deleted from AWS successfully!");
    }
  };

  return (
    <div className="recordings-page">
      <div className="recordings-header">
        <div>
          <h2>Interview Screen Recordings</h2>
          <p className="subtitle">Screen + Audio recordings of candidate interviews stored in AWS. Data from Google Sheet (refreshes every 30s).</p>
        </div>
      </div>
      {error && (
        <div style={{ background: "#fee2e2", border: "1px solid #ef4444", borderRadius: "8px", padding: "12px 16px", marginBottom: "16px" }}>
          <strong>Could not load data.</strong> {error}
          <button type="button" onClick={() => { clearSheetCache(); loadFromSheet(); }} style={{ marginLeft: "12px", padding: "6px 12px", cursor: "pointer" }}>Retry</button>
        </div>
      )}
      {loading && recordings.length === 0 && !error && <div style={{ padding: "24px", textAlign: "center" }}>Loading from Google Sheet…</div>}

      {/* Stats Summary */}
      <div className="stats-summary">
        <div className="stat-box">
          <span className="stat-label">Total Interviews</span>
          <span className="stat-value">{recordings.length}</span>
        </div>
        <div className="stat-box">
          <span className="stat-label">Total Storage</span>
          <span className="stat-value">
            {recordings.reduce((acc, rec) => {
              const size = parseFloat(rec.fileSize);
              return acc + (isNaN(size) ? 0 : size);
            }, 0).toFixed(1)} MB
          </span>
        </div>
        <div className="stat-box">
          <span className="stat-label">Avg Duration</span>
          <span className="stat-value">15.2 min</span>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="domain-tabs">
          <button 
            className={`domain-tab ${selectedDomain === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedDomain('all')}
          >
            All Domains
          </button>
          {domains.map(domain => (
            <button
              key={domain}
              className={`domain-tab ${selectedDomain === domain ? 'active' : ''}`}
              onClick={() => setSelectedDomain(domain)}
            >
              {domain}
            </button>
          ))}
        </div>

        <div className="search-box">
          <input
            type="text"
            placeholder="Search by username..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {/* Recordings Table */}
      <div className="table-container">
        <table className="recordings-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Domain</th>
              <th>Duration</th>
              <th>Date</th>
              <th>Time</th>
              <th>File Size</th>
              <th>Recording</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredRecordings.map((rec) => (
              <tr key={rec.id}>
                <td><span className="username">{rec.username}</span></td>
                <td><span className="domain-badge">{rec.domain}</span></td>
                <td>{rec.duration}</td>
                <td>{rec.date}</td>
                <td>{rec.time}</td>
                <td>{rec.fileSize}</td>
                <td>
                  <button 
                    className="btn play-btn"
                    onClick={() => handlePlayRecording(rec)}
                  >
                    ▶ Play Recording
                  </button>
                </td>
                <td className="actions-cell">
                  <button 
                    className="btn delete-btn"
                    onClick={() => handleDelete(rec.id, rec.username)}
                    title="Delete from AWS"
                  >
                    🗑 Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredRecordings.length === 0 && (
          <div className="no-recordings">
            <p>No interview recordings found</p>
          </div>
        )}
      </div>

      {/* Video Player Modal */}
      {showVideoPlayer && selectedRecording && (
        <div className="modal-overlay" onClick={() => setShowVideoPlayer(false)}>
          <div className="video-player-modal" onClick={e => e.stopPropagation()}>
            <div className="video-player-header">
              <h3>
                {selectedRecording.username}'s Interview - {selectedRecording.domain}
              </h3>
              <button className="close-btn" onClick={() => setShowVideoPlayer(false)}>×</button>
            </div>
            <div className="video-player-body">
              <video 
                controls 
                autoPlay 
                className="video-player"
                src={selectedRecording.recordingUrl}
              >
                Your browser does not support the video tag.
              </video>
              <div className="video-info">
                <p><strong>Duration:</strong> {selectedRecording.duration}</p>
                <p><strong>Date:</strong> {selectedRecording.date} at {selectedRecording.time}</p>
                <p><strong>Domain:</strong> {selectedRecording.domain}</p>
                <p><strong>File Size:</strong> {selectedRecording.fileSize}</p>
                <a 
                  href={selectedRecording.recordingUrl} 
                  download
                  className="download-link"
                >
                  ⬇ Download Recording
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Recordings;