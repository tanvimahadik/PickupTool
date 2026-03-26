import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './UserProfilePage.css';

const UserProfilePage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [interviews, setInterviews] = useState([]);
  const [reports, setReports] = useState([]);
  const [selectedInterview, setSelectedInterview] = useState(null);

  // Check if admin is trying to access user profile
  useEffect(() => {
    const username = localStorage.getItem('username');
    if (username === 'admin') {
      console.log("🔐 Admin detected in user profile page, redirecting to admin portal");
      navigate('/admin-login');
    }
  }, [navigate]);

  const fetchUserData = useCallback(async () => {
    try {
      // Fetch complete user info
      const response = await fetch('http://localhost:5000/user-info', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setUser({
            username: data.user.username,
            email: data.user.email,
            domain: data.user.domain || null,
            joinDate: data.user.joinDate,
            category: data.user.category || 'Individual',
            planType: data.user.planType || 'Monthly',
            totalInterviews: data.user.totalInterviews || 0,
            totalAnswers: data.user.totalAnswers || 0
          });
          console.log('✅ Fetched complete user data:', data.user);
        }
      } else {
        // Fallback to check-session
        const sessionResponse = await fetch('http://localhost:5000/check-session', {
          credentials: 'include'
        });
        const sessionData = await sessionResponse.json();
        
        if (sessionData.loggedIn) {
          setUser({
            username: sessionData.username,
            email: sessionData.email || `${sessionData.username}@example.com`,
            domain: null,
            joinDate: new Date().toISOString().split('T')[0],
            category: 'Individual',
            planType: 'Monthly',
            totalInterviews: 0,
            totalAnswers: 0
          });
        } else {
          navigate('/login');
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      navigate('/login');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // Enable scrolling on mount, disable on unmount
  useEffect(() => {
    // Store original styles
    const originalHtmlOverflow = document.documentElement.style.overflow;
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlHeight = document.documentElement.style.height;
    const originalBodyHeight = document.body.style.height;

    // Enable scrolling
    document.documentElement.style.overflow = 'auto';
    document.body.style.overflow = 'auto';
    document.documentElement.style.height = 'auto';
    document.body.style.height = 'auto';

    // Cleanup: restore original styles
    return () => {
      document.documentElement.style.overflow = originalHtmlOverflow;
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.height = originalHtmlHeight;
      document.body.style.height = originalBodyHeight;
    };
  }, []);

  const fetchInterviews = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:5000/api/user-interviews', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Fetched interview data:', data);
        console.log('📊 Number of interviews:', data.interviews?.length);
        console.log('📊 Interview scores:', data.interviews?.map(i => ({ 
          date: i.date, 
          score: i.score,
          eyeContact: i.eyeContact,
          emotion: i.emotion,
          posture: i.posture
        })));
        setInterviews(data.interviews || []);
      } else {
        console.error('Failed to fetch interviews, status:', response.status);
        setInterviews([]);
      }
    } catch (error) {
      console.error('Error fetching interviews:', error);
      setInterviews([]);
    }
  }, []);

  const fetchReports = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:5000/user-reports', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setReports(Array.isArray(data) ? data : []);
        console.log('✅ Fetched reports:', data);
      } else {
        console.error('Failed to fetch reports, status:', response.status);
        setReports([]);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
      setReports([]);
    }
  }, []);

  useEffect(() => {
    fetchUserData();
    fetchInterviews();
    fetchReports();
  }, [fetchUserData, fetchInterviews, fetchReports]);

  // Auto-refresh reports when any are pending/processing
  useEffect(() => {
    const hasActiveReports = reports.some(r => r.status === 'pending' || r.status === 'processing');
    const shouldPoll = activeTab === 'reports' || hasActiveReports;
    if (!shouldPoll) return;

    const interval = setInterval(() => {
      fetchReports();
    }, hasActiveReports ? 8000 : 30000); // poll every 8s if actively generating

    return () => clearInterval(interval);
  }, [activeTab, fetchReports, reports]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (selectedInterview) {
      document.body.classList.add('modal-open');
      document.body.style.overflow = 'hidden';
    } else {
      document.body.classList.remove('modal-open');
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.classList.remove('modal-open');
      document.body.style.overflow = 'unset';
    };
  }, [selectedInterview]);

  const downloadReport = async (filename) => {
    try {
      const response = await fetch(`http://localhost:5000/api/download-report/${filename}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Error downloading report:', error);
      alert('Failed to download report');
    }
  };

  const calculateStats = () => {
    if (interviews.length === 0) {
      console.log('⚠️ No interviews found for stats calculation');
      return { avgScore: 0, totalInterviews: 0, bestScore: 0 };
    }
    
    console.log('📊 Calculating stats from interviews:', interviews);
    
    const avgScore = Math.round(
      interviews.reduce((sum, i) => sum + (i.score || 0), 0) / interviews.length
    );
    const bestScore = Math.max(...interviews.map(i => i.score || 0));
    
    console.log('📈 Stats calculated:', { avgScore, totalInterviews: interviews.length, bestScore });
    
    return {
      avgScore,
      totalInterviews: interviews.length,
      bestScore
    };
  };

  const calculateAverage = (interviews, field) => {
    if (interviews.length === 0) return 0;
    return Math.round(
      interviews.reduce((sum, i) => sum + i[field], 0) / interviews.length
    );
  };

  const getStrengths = (interviews) => {
    if (interviews.length === 0) return ['Complete interviews to see your strengths'];
    
    const avgEye = calculateAverage(interviews, 'eyeContact');
    const avgEmotion = calculateAverage(interviews, 'emotion');
    const avgPosture = calculateAverage(interviews, 'posture');
    
    const strengths = [];
    
    if (avgEye >= 80) strengths.push(`Excellent eye contact (${avgEye}% average)`);
    if (avgEmotion >= 80) strengths.push(`Great emotional expression (${avgEmotion}% average)`);
    if (avgPosture >= 80) strengths.push(`Strong body posture (${avgPosture}% average)`);
    
    if (strengths.length === 0) {
      if (avgEye >= avgEmotion && avgEye >= avgPosture) {
        strengths.push(`Eye contact is your strongest area (${avgEye}%)`);
      } else if (avgEmotion >= avgEye && avgEmotion >= avgPosture) {
        strengths.push(`Emotional expression is your strongest area (${avgEmotion}%)`);
      } else {
        strengths.push(`Body posture is your strongest area (${avgPosture}%)`);
      }
    }
    
    // Check for improvement trend
    if (interviews.length >= 2) {
      const recent = interviews[0].score;
      const previous = interviews[1].score;
      if (recent > previous) {
        strengths.push(`Showing improvement: ${recent}% vs ${previous}% in last interview`);
      }
    }
    
    return strengths.length > 0 ? strengths : ['Keep practicing to build your strengths'];
  };

  const getWeaknesses = (interviews) => {
    if (interviews.length === 0) return ['Complete interviews to identify areas for improvement'];
    
    const avgEye = calculateAverage(interviews, 'eyeContact');
    const avgEmotion = calculateAverage(interviews, 'emotion');
    const avgPosture = calculateAverage(interviews, 'posture');
    
    const weaknesses = [];
    
    if (avgEye < 70) weaknesses.push(`Eye contact needs work (${avgEye}% average)`);
    if (avgEmotion < 70) weaknesses.push(`Emotional expression could improve (${avgEmotion}% average)`);
    if (avgPosture < 70) weaknesses.push(`Body posture needs attention (${avgPosture}% average)`);
    
    if (weaknesses.length === 0) {
      if (avgEye <= avgEmotion && avgEye <= avgPosture) {
        weaknesses.push(`Focus on improving eye contact (${avgEye}%)`);
      } else if (avgEmotion <= avgEye && avgEmotion <= avgPosture) {
        weaknesses.push(`Work on emotional expression (${avgEmotion}%)`);
      } else {
        weaknesses.push(`Maintain better body posture (${avgPosture}%)`);
      }
    }
    
    return weaknesses.length > 0 ? weaknesses : ['Great job! Keep maintaining your performance'];
  };

  const getRecommendations = (interview) => {
    const recommendations = [];
    
    if (interview.eyeContact < 70) {
      recommendations.push('Practice maintaining eye contact with the camera for at least 80% of your response time');
    } else if (interview.eyeContact < 80) {
      recommendations.push('Good eye contact! Try to maintain it more consistently throughout your answers');
    }
    
    if (interview.emotion < 70) {
      recommendations.push('Show more enthusiasm and positive emotions when answering questions');
      recommendations.push('Practice smiling naturally and varying your facial expressions');
    } else if (interview.emotion < 80) {
      recommendations.push('Your emotional expression is good, try to be even more engaging');
    }
    
    if (interview.posture < 70) {
      recommendations.push('Sit upright with your shoulders back and maintain professional posture');
      recommendations.push('Avoid slouching or leaning too much during the interview');
    } else if (interview.posture < 80) {
      recommendations.push('Maintain your good posture consistently throughout the interview');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Excellent performance! Keep up the great work');
      recommendations.push('Continue practicing to maintain your high standards');
    }
    
    return recommendations;
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const stats = calculateStats();
  
  console.log('📊 Final stats for display:', stats);
  console.log('📊 Interviews array:', interviews);

  return (
    <div className="user-profile-page">
      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-banner"></div>
        <div className="profile-info-section">
          <div className="profile-avatar-large">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div className="profile-details">
            <h1>{user.username}</h1>
            <p className="profile-email">📧 {user.email}</p>
            <div className="profile-badges">
              <span className="badge category">{user.category}</span>
              <span className="badge plan">{user.planType} Plan</span>
              {user.domain && <span className="badge domain">{user.domain}</span>}
              <span className="badge join-date">Member since {new Date(user.joinDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="profile-stats">
        <div className="stat-card">
          <div className="stat-icon">🎯</div>
          <div className="stat-content">
            <span className="stat-value">{stats.avgScore || 0}%</span>
            <span className="stat-label">Average Score</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🎥</div>
          <div className="stat-content">
            <span className="stat-value">{stats.totalInterviews || 0}</span>
            <span className="stat-label">Total Interviews</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⭐</div>
          <div className="stat-content">
            <span className="stat-value">{stats.bestScore || 0}%</span>
            <span className="stat-label">Best Score</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📄</div>
          <div className="stat-content">
            <span className="stat-value">{reports.length || 0}</span>
            <span className="stat-label">Reports Generated</span>
          </div>
        </div>
        {interviews.length > 0 && (
          <div className="stat-card">
            <div className="stat-icon">🕒</div>
            <div className="stat-content">
              <span className="stat-value">{interviews[0]?.score || 0}%</span>
              <span className="stat-label">Latest Score</span>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="profile-tabs">
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`tab-btn ${activeTab === 'interviews' ? 'active' : ''}`}
          onClick={() => setActiveTab('interviews')}
        >
          Interview History
        </button>
        <button
          className={`tab-btn ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          My Reports
        </button>
        <button
          className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          Settings
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="overview-content">
            {interviews.length > 0 ? (
              <div className="content-grid">
                <div className="content-card">
                  <h3>Recent Activity</h3>
                  {interviews.slice(0, 5).map(interview => (
                    <div key={interview.id} className="activity-item">
                      <div className="activity-icon">🎯</div>
                      <div className="activity-details">
                        <p className="activity-title">
                          Completed {interview.domain} Interview
                        </p>
                        <p className="activity-meta">
                          {new Date(interview.date).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric',
                            year: 'numeric'
                          })} • Score: {interview.score}% • Duration: {interview.duration}
                        </p>
                        <div className="activity-scores">
                          <span className="mini-score eye">👁️ {interview.eyeContact}%</span>
                          <span className="mini-score emotion">😊 {interview.emotion}%</span>
                          <span className="mini-score posture">🧍 {interview.posture}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="content-card">
                  <h3>Latest Performance Overview</h3>
                  <div className="latest-interview-summary">
                    <div className="summary-header">
                      <span className="summary-domain">{interviews[0]?.domain}</span>
                      <span className="summary-date">{interviews[0]?.date}</span>
                    </div>
                    <div className="summary-score-circle">
                      <div className="mini-circle">
                        <span className="mini-circle-value">{interviews[0]?.score}%</span>
                        <span className="mini-circle-label">Overall</span>
                      </div>
                    </div>
                  </div>
                  <div className="performance-metrics">
                    <div className="metric-item">
                      <span className="metric-label">Eye Contact</span>
                      <div className="metric-bar">
                        <div
                          className="metric-fill eye"
                          style={{ width: `${interviews[0]?.eyeContact || 0}%` }}
                        ></div>
                      </div>
                      <span className="metric-value">{interviews[0]?.eyeContact || 0}%</span>
                    </div>
                    <div className="metric-item">
                      <span className="metric-label">Emotion</span>
                      <div className="metric-bar">
                        <div
                          className="metric-fill emotion"
                          style={{ width: `${interviews[0]?.emotion || 0}%` }}
                        ></div>
                      </div>
                      <span className="metric-value">{interviews[0]?.emotion || 0}%</span>
                    </div>
                    <div className="metric-item">
                      <span className="metric-label">Posture</span>
                      <div className="metric-bar">
                        <div
                          className="metric-fill posture"
                          style={{ width: `${interviews[0]?.posture || 0}%` }}
                        ></div>
                      </div>
                      <span className="metric-value">{interviews[0]?.posture || 0}%</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="no-data">
                <div className="empty-state-icon">📊</div>
                <h3>No Interview Data Yet</h3>
                <p>Start your first interview to see your performance analysis and insights here.</p>
                <button
                  className="primary-btn"
                  onClick={() => navigate('/video')}
                >
                  🎥 Start Your First Interview
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'interviews' && (
          <div className="interviews-content">
            <div className="content-card">
              <h3>Interview History & Detailed Analysis</h3>
              {interviews.length > 0 ? (
                <>
                  <div className="interviews-table-wrapper">
                    <table className="interviews-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Domain</th>
                          <th>Duration</th>
                          <th>Eye Contact</th>
                          <th>Emotion</th>
                          <th>Posture</th>
                          <th>Score</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {interviews.map(interview => (
                          <tr key={interview.id}>
                            <td>{interview.date}</td>
                            <td>
                              <span className="domain-tag">{interview.domain}</span>
                            </td>
                            <td>{interview.duration}</td>
                            <td>
                              <span className="score-badge">{interview.eyeContact}%</span>
                            </td>
                            <td>
                              <span className="score-badge">{interview.emotion}%</span>
                            </td>
                            <td>
                              <span className="score-badge">{interview.posture}%</span>
                            </td>
                            <td>
                              <span className={`score-badge ${interview.score >= 80 ? 'high' : interview.score >= 70 ? 'medium' : 'low'}`}>
                                {interview.score}%
                              </span>
                            </td>
                            <td>
                              <span className={`status-badge ${interview.status}`}>
                                {interview.status}
                              </span>
                            </td>
                            <td>
                              <button
                                className="view-analysis-btn"
                                onClick={() => setSelectedInterview(interview)}
                              >
                                📊 View Analysis
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Performance Trends */}
                  <div className="performance-trends">
                    <h4>Performance Trends</h4>
                    <div className="trends-grid">
                      <div className="trend-card">
                        <div className="trend-header">
                          <span className="trend-label">Eye Contact</span>
                          <span className="trend-value">{calculateAverage(interviews, 'eyeContact')}%</span>
                        </div>
                        <div className="trend-chart">
                          {interviews.slice(0, 5).reverse().map((interview, idx) => (
                            <div key={idx} className="trend-bar-wrapper">
                              <div 
                                className="trend-bar eye"
                                style={{ height: `${interview.eyeContact}%` }}
                                title={`${interview.date}: ${interview.eyeContact}%`}
                              ></div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="trend-card">
                        <div className="trend-header">
                          <span className="trend-label">Emotion</span>
                          <span className="trend-value">{calculateAverage(interviews, 'emotion')}%</span>
                        </div>
                        <div className="trend-chart">
                          {interviews.slice(0, 5).reverse().map((interview, idx) => (
                            <div key={idx} className="trend-bar-wrapper">
                              <div 
                                className="trend-bar emotion"
                                style={{ height: `${interview.emotion}%` }}
                                title={`${interview.date}: ${interview.emotion}%`}
                              ></div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="trend-card">
                        <div className="trend-header">
                          <span className="trend-label">Posture</span>
                          <span className="trend-value">{calculateAverage(interviews, 'posture')}%</span>
                        </div>
                        <div className="trend-chart">
                          {interviews.slice(0, 5).reverse().map((interview, idx) => (
                            <div key={idx} className="trend-bar-wrapper">
                              <div 
                                className="trend-bar posture"
                                style={{ height: `${interview.posture}%` }}
                                title={`${interview.date}: ${interview.posture}%`}
                              ></div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="trend-card">
                        <div className="trend-header">
                          <span className="trend-label">Overall Score</span>
                          <span className="trend-value">{calculateAverage(interviews, 'score')}%</span>
                        </div>
                        <div className="trend-chart">
                          {interviews.slice(0, 5).reverse().map((interview, idx) => (
                            <div key={idx} className="trend-bar-wrapper">
                              <div 
                                className="trend-bar overall"
                                style={{ height: `${interview.score}%` }}
                                title={`${interview.date}: ${interview.score}%`}
                              ></div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Strengths and Weaknesses */}
                  <div className="analysis-insights">
                    <div className="insight-section">
                      <h4>💪 Strengths</h4>
                      <div className="insight-list">
                        {getStrengths(interviews).map((strength, idx) => (
                          <div key={idx} className="insight-item strength">
                            <span className="insight-icon">✓</span>
                            <span className="insight-text">{strength}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="insight-section">
                      <h4>📈 Areas for Improvement</h4>
                      <div className="insight-list">
                        {getWeaknesses(interviews).map((weakness, idx) => (
                          <div key={idx} className="insight-item weakness">
                            <span className="insight-icon">!</span>
                            <span className="insight-text">{weakness}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="no-data">
                  <p>No interviews completed yet</p>
                  <button
                    className="primary-btn"
                    onClick={() => navigate('/video')}
                  >
                    Start Your First Interview
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Detailed Interview Analysis Modal */}
        {selectedInterview && (
          <div className="modal-overlay" onClick={() => setSelectedInterview(null)}>
            <div className="analysis-modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <h3>Detailed Analysis</h3>
                  <p className="modal-subtitle">{selectedInterview.domain} - {selectedInterview.date}</p>
                </div>
                <button className="close-btn" onClick={() => setSelectedInterview(null)}>×</button>
              </div>

              <div className="modal-body">
                {/* Overall Score Circle */}
                <div className="score-circle-section">
                  <div className="score-circle">
                    <svg width="200" height="200" viewBox="0 0 200 200">
                      <circle
                        cx="100"
                        cy="100"
                        r="80"
                        fill="none"
                        stroke="#e0e0e0"
                        strokeWidth="20"
                      />
                      <circle
                        cx="100"
                        cy="100"
                        r="80"
                        fill="none"
                        stroke={selectedInterview.score >= 80 ? '#4caf50' : selectedInterview.score >= 70 ? '#ff9800' : '#f44336'}
                        strokeWidth="20"
                        strokeDasharray={`${selectedInterview.score * 5.03} 503`}
                        strokeLinecap="round"
                        transform="rotate(-90 100 100)"
                      />
                      <text x="100" y="100" textAnchor="middle" dy="10" fontSize="40" fontWeight="bold" fill="#333">
                        {selectedInterview.score}%
                      </text>
                      <text x="100" y="130" textAnchor="middle" fontSize="14" fill="#666">
                        Overall Score
                      </text>
                    </svg>
                  </div>
                </div>

                {/* Detailed Metrics */}
                <div className="detailed-metrics">
                  <div className="metric-detail">
                    <div className="metric-detail-header">
                      <span className="metric-detail-label">👁️ Eye Contact</span>
                      <span className="metric-detail-value">{selectedInterview.eyeContact}%</span>
                    </div>
                    <div className="metric-detail-bar">
                      <div 
                        className="metric-detail-fill eye"
                        style={{ width: `${selectedInterview.eyeContact}%` }}
                      ></div>
                    </div>
                    <p className="metric-detail-desc">
                      {selectedInterview.eyeContact >= 80 
                        ? 'Excellent eye contact maintained throughout the interview.'
                        : selectedInterview.eyeContact >= 70
                        ? 'Good eye contact, with room for improvement.'
                        : 'Focus on maintaining consistent eye contact with the camera.'}
                    </p>
                  </div>

                  <div className="metric-detail">
                    <div className="metric-detail-header">
                      <span className="metric-detail-label">😊 Emotion & Expression</span>
                      <span className="metric-detail-value">{selectedInterview.emotion}%</span>
                    </div>
                    <div className="metric-detail-bar">
                      <div 
                        className="metric-detail-fill emotion"
                        style={{ width: `${selectedInterview.emotion}%` }}
                      ></div>
                    </div>
                    <p className="metric-detail-desc">
                      {selectedInterview.emotion >= 80 
                        ? 'Great emotional expression and engagement.'
                        : selectedInterview.emotion >= 70
                        ? 'Good emotional presence, try to be more expressive.'
                        : 'Work on showing more enthusiasm and positive emotions.'}
                    </p>
                  </div>

                  <div className="metric-detail">
                    <div className="metric-detail-header">
                      <span className="metric-detail-label">🧍 Body Posture</span>
                      <span className="metric-detail-value">{selectedInterview.posture}%</span>
                    </div>
                    <div className="metric-detail-bar">
                      <div 
                        className="metric-detail-fill posture"
                        style={{ width: `${selectedInterview.posture}%` }}
                      ></div>
                    </div>
                    <p className="metric-detail-desc">
                      {selectedInterview.posture >= 80 
                        ? 'Excellent posture maintained throughout.'
                        : selectedInterview.posture >= 70
                        ? 'Good posture overall, maintain consistency.'
                        : 'Focus on sitting upright and maintaining professional posture.'}
                    </p>
                  </div>
                </div>

                {/* Interview Details */}
                <div className="interview-details-grid">
                  <div className="detail-item">
                    <span className="detail-label">Duration</span>
                    <span className="detail-value">{selectedInterview.duration}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Questions</span>
                    <span className="detail-value">{selectedInterview.totalQuestions || 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Domain</span>
                    <span className="detail-value">{selectedInterview.domain}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Status</span>
                    <span className="detail-value">{selectedInterview.status}</span>
                  </div>
                </div>

                {/* Recommendations */}
                <div className="recommendations-section">
                  <h4>💡 Recommendations</h4>
                  <ul className="recommendations-list">
                    {getRecommendations(selectedInterview).map((rec, idx) => (
                      <li key={idx}>{rec}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="reports-content">
            <div className="content-card">
              <div className="reports-header-section">
                <h3>📄 My Interview Reports</h3>
                <button
                  className="refresh-btn"
                  onClick={fetchReports}
                  title="Refresh reports"
                >
                  🔄 Refresh
                </button>
              </div>

              {reports.length === 0 ? (
                <div className="no-reports">
                  <div className="empty-state-icon">📊</div>
                  <p>No reports generated yet</p>
                  <p className="hint-text">Complete an interview, then click "Generate Report" to create one.</p>
                  <button className="primary-btn" onClick={() => navigate('/final-report')}>
                    Generate Report
                  </button>
                </div>
              ) : (
                <div className="reports-list">
                  {reports.map(report => {
                    const isPending = report.status === 'pending';
                    const isProcessing = report.status === 'processing';
                    const isCompleted = report.status === 'completed';
                    const isFailed = report.status === 'failed';
                    const isActive = isPending || isProcessing;

                    return (
                      <div key={report._id} className={`report-status-card ${report.status}`}>
                        <div className="report-status-icon">
                          {isActive && <span className="spinner-sm"></span>}
                          {isCompleted && <span>✅</span>}
                          {isFailed && <span>❌</span>}
                        </div>
                        <div className="report-status-body">
                          <div className="report-status-top">
                            <span className="report-session-id">Session: {report.sessionId}</span>
                            <span className={`status-pill ${report.status}`}>
                              {isPending && '⏳ Pending'}
                              {isProcessing && '⚙️ Processing...'}
                              {isCompleted && '✅ Completed'}
                              {isFailed && '❌ Failed'}
                            </span>
                          </div>
                          <div className="report-status-meta">
                            <span>📚 {report.subject || 'Unknown Subject'}</span>
                            <span>🕒 {new Date(report.createdAt).toLocaleString()}</span>
                          </div>
                          {isActive && (
                            <p className="report-processing-hint">Generating your report — this may take up to 3 minutes. Please wait...</p>
                          )}
                          {isFailed && (
                            <p className="report-error-hint">⚠️ {report.error || 'Report generation failed.'}<br/>
                              <a href="/final-report" style={{color: '#667eea'}}>Try again →</a>
                            </p>
                          )}
                        </div>
                        {isCompleted && report.pdfUrl && (
                          <button
                            className="download-btn"
                            onClick={() => {
                              fetch(`http://localhost:5000/download-report/${report._id}`, { credentials: 'include' })
                                .then(res => res.blob())
                                .then(blob => {
                                  const url = window.URL.createObjectURL(blob);
                                  const a = document.createElement('a');
                                  a.href = url;
                                  a.download = `report_${report.sessionId}.pdf`;
                                  document.body.appendChild(a);
                                  a.click();
                                  window.URL.revokeObjectURL(url);
                                  document.body.removeChild(a);
                                })
                                .catch(() => alert('Failed to download report'));
                            }}
                          >
                            📥 Download PDF
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="settings-content">
            <div className="content-card">
              <h3>Account Information</h3>
              <div className="settings-section">
                <div className="setting-item">
                  <label>Username</label>
                  <input type="text" value={user.username} disabled />
                </div>
                <div className="setting-item">
                  <label>Email Address</label>
                  <input type="email" value={user.email} disabled />
                </div>
                <div className="setting-item">
                  <label>Account Category</label>
                  <input type="text" value={user.category} disabled />
                </div>
                <div className="setting-item">
                  <label>Subscription Plan</label>
                  <input type="text" value={user.planType} disabled />
                </div>
                <div className="setting-item">
                  <label>Domain/Specialization</label>
                  <input type="text" value={user.domain || 'Not set'} disabled />
                </div>
                <div className="setting-item">
                  <label>Member Since</label>
                  <input type="text" value={new Date(user.joinDate).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })} disabled />
                </div>
              </div>
              
              <div className="account-stats-section">
                <h4>Account Statistics</h4>
                <div className="stats-grid-settings">
                  <div className="stat-item-settings">
                    <span className="stat-label-settings">Total Interviews</span>
                    <span className="stat-value-settings">{user.totalInterviews || stats.totalInterviews}</span>
                  </div>
                  <div className="stat-item-settings">
                    <span className="stat-label-settings">Total Questions Answered</span>
                    <span className="stat-value-settings">{user.totalAnswers || 0}</span>
                  </div>
                  <div className="stat-item-settings">
                    <span className="stat-label-settings">Average Score</span>
                    <span className="stat-value-settings">{stats.avgScore}%</span>
                  </div>
                  <div className="stat-item-settings">
                    <span className="stat-label-settings">Best Performance</span>
                    <span className="stat-value-settings">{stats.bestScore}%</span>
                  </div>
                  <div className="stat-item-settings">
                    <span className="stat-label-settings">Reports Generated</span>
                    <span className="stat-value-settings">{reports.length}</span>
                  </div>
                  <div className="stat-item-settings">
                    <span className="stat-label-settings">Account Status</span>
                    <span className="stat-value-settings status-active">Active</span>
                  </div>
                </div>
              </div>

              <p className="settings-note">
                💡 To update your account information or change your subscription plan, please contact our support team at support@interviewsystem.com
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfilePage;
