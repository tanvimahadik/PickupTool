import { useState, useEffect, useCallback } from "react";
import { fetchSheet, REFETCH_INTERVAL_MS, clearSheetCache } from "../api";
import { useNavigate } from "react-router-dom";
import "./Notifications.css";

function Notifications() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("compose");
  const [showUserSelector, setShowUserSelector] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [replyTo, setReplyTo] = useState(null);
  const [emailForm, setEmailForm] = useState({
    to: [],
    subject: "",
    message: "",
    template: "general",
    scheduleDate: "",
    priority: "normal",
    attachments: []
  });

  const [users, setUsers] = useState([]);
  const [sentEmails, setSentEmails] = useState([]);
  const [analytics, setAnalytics] = useState({ totalEmailsSent: "0", openRate: "0%", clickRate: "0%", bounceRate: "0%" });
  const [templates, setTemplates] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadFromSheet = useCallback(async () => {
    try {
      setError(null);
      const [usersData, sentData, templatesData, analyticsData] = await Promise.all([
        fetchSheet("NotificationUsers"),
        fetchSheet("SentEmails"),
        fetchSheet("EmailTemplates"),
        fetchSheet("EmailAnalytics"),
      ]);
      setUsers(usersData?.length ? usersData : []);
      setSentEmails(sentData?.length ? sentData.map((e) => ({ ...e, to: typeof e.to === "string" ? e.to.split(",").map((s) => s.trim()) : (e.to || []) })) : []);
      if (templatesData?.length) {
        const t = {};
        templatesData.forEach((row) => {
          if (row.id) t[row.id] = { id: row.id, name: row.name, subject: row.subject, message: row.message || "", tags: row.tags?.split?.(/,\s*/) || [] };
        });
        setTemplates(t);
      } else setTemplates({});
      if (analyticsData?.[0]) setAnalytics((a) => ({ ...a, ...analyticsData[0] }));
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

  // Filter users based on search
  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle template selection
  const handleTemplateChange = (templateKey) => {
    const template = templates[templateKey];
    setEmailForm({
      ...emailForm,
      template: templateKey,
      subject: template.subject,
      message: template.message
    });
  };

  // Handle user selection
  const handleSelectUser = (user) => {
    if (!selectedUsers.find(u => u.id === user.id)) {
      setSelectedUsers([...selectedUsers, user]);
      setEmailForm({
        ...emailForm,
        to: [...emailForm.to, user.name]
      });
    }
    setSearchTerm("");
    setShowUserSelector(false);
  };

  // Handle remove user
  const handleRemoveUser = (userName) => {
    setSelectedUsers(selectedUsers.filter(u => u.name !== userName));
    setEmailForm({
      ...emailForm,
      to: emailForm.to.filter(name => name !== userName)
    });
  };

  // Handle select all users
  const handleSelectAll = () => {
    setSelectedUsers(users);
    setEmailForm({
      ...emailForm,
      to: ["All Users"]
    });
    setShowUserSelector(false);
  };

  // Handle select by category
  const handleSelectByCategory = (category) => {
    const categoryUsers = users.filter(u => u.category === category);
    setSelectedUsers(categoryUsers);
    setEmailForm({
      ...emailForm,
      to: [`All ${category}s`]
    });
    setShowUserSelector(false);
  };

  // Handle send email
  const handleSendEmail = () => {
    if (emailForm.to.length === 0) {
      alert("Please select at least one recipient");
      return;
    }
    if (!emailForm.subject) {
      alert("Please enter a subject");
      return;
    }
    if (!emailForm.message) {
      alert("Please enter a message");
      return;
    }

    const newEmail = {
      id: sentEmails.length + 1,
      to: emailForm.to,
      subject: emailForm.subject,
      message: emailForm.message,
      sentAt: new Date().toLocaleString(),
      status: "delivered",
      opens: 0
    };

    setSentEmails([newEmail, ...sentEmails]);
    alert("Email sent successfully!");
    
    // Reset form
    setEmailForm({
      to: [],
      subject: "",
      message: "",
      template: "general",
      scheduleDate: "",
      priority: "normal",
      attachments: []
    });
    setSelectedUsers([]);
    setActiveTab("sent");
  };

  // Handle schedule email
  const handleScheduleEmail = () => {
    if (!emailForm.scheduleDate) {
      alert("Please select a schedule date");
      return;
    }
    alert(`Email scheduled for ${new Date(emailForm.scheduleDate).toLocaleString()}`);
  };

  // Handle reply to email
  const handleReply = (email) => {
    setReplyTo(email);
    setActiveTab('compose');
    setEmailForm({
      ...emailForm,
      subject: `Re: ${email.subject}`,
      message: `\n\n--- Original Message ---\n${email.message}`,
      to: email.to
    });
  };

  // Handle insert variable
  const insertVariable = (variable) => {
    const textarea = document.querySelector('.message-input');
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = emailForm.message;
    const newText = text.substring(0, start) + variable + text.substring(end);
    setEmailForm({...emailForm, message: newText});
  };

  return (
    <div className="notifications-page">
      <div className="notifications-header">
        <div>
          <h2>Email Communications</h2>
          <p className="subtitle">Send and manage email notifications to users. Data from Google Sheet (refreshes every 30s).</p>
        </div>
        <button className="back-btn" onClick={() => navigate('/dashboard')}>
          ← Back to Dashboard
        </button>
      </div>
      {error && (
        <div style={{ background: "#fee2e2", border: "1px solid #ef4444", borderRadius: "8px", padding: "12px 16px", marginBottom: "16px" }}>
          <strong>Could not load data.</strong> {error}
          <button type="button" onClick={() => { clearSheetCache(); loadFromSheet(); }} style={{ marginLeft: "12px", padding: "6px 12px", cursor: "pointer" }}>Retry</button>
        </div>
      )}
      {loading && users.length === 0 && sentEmails.length === 0 && !error && (
        <div style={{ padding: "24px", textAlign: "center" }}>Loading from Google Sheet…</div>
      )}

      {/* Tabs */}
      <div className="notifications-tabs">
        <button 
          className={`tab-btn ${activeTab === 'compose' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('compose');
            setReplyTo(null);
          }}
        >
          ✏️ Compose New
        </button>
        <button 
          className={`tab-btn ${activeTab === 'sent' ? 'active' : ''}`}
          onClick={() => setActiveTab('sent')}
        >
          📤 Sent Emails
        </button>
        <button 
          className={`tab-btn ${activeTab === 'templates' ? 'active' : ''}`}
          onClick={() => setActiveTab('templates')}
        >
          📋 Templates
        </button>
        <button 
          className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          📊 Analytics
        </button>
      </div>

      {/* Compose Tab */}
      {activeTab === 'compose' && (
        <div className="compose-container">
          <div className="compose-form">
            {replyTo && (
              <div className="reply-indicator">
                <span>Replying to: {replyTo.subject}</span>
                <button onClick={() => setReplyTo(null)}>Cancel Reply</button>
              </div>
            )}

            {/* To Field */}
            <div className="form-group">
              <label>To <span className="required">*</span></label>
              <div className="recipients-area">
                <div className="selected-recipients">
                  {selectedUsers.map(user => (
                    <span key={user.id} className="recipient-tag">
                      {user.name}
                      <button 
                        className="remove-recipient"
                        onClick={() => handleRemoveUser(user.name)}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  {emailForm.to.length === 0 && (
                    <span className="placeholder">Select recipients</span>
                  )}
                </div>
                <button 
                  className="select-users-btn"
                  onClick={() => setShowUserSelector(!showUserSelector)}
                >
                  👥 Choose Users
                </button>
              </div>

              {/* User Selector Dropdown */}
              {showUserSelector && (
                <div className="user-selector">
                  <div className="selector-header">
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="search-input"
                      autoFocus
                    />
                    <div className="selector-actions">
                      <button className="select-all-btn" onClick={handleSelectAll}>
                        All Users
                      </button>
                      <button className="select-category-btn" onClick={() => handleSelectByCategory('Individual')}>
                        Individuals
                      </button>
                      <button className="select-category-btn" onClick={() => handleSelectByCategory('Coach')}>
                        Coaches
                      </button>
                      <button className="select-category-btn" onClick={() => handleSelectByCategory('Institute')}>
                        Institutes
                      </button>
                    </div>
                  </div>
                  <div className="users-list">
                    {filteredUsers.map(user => (
                      <div 
                        key={user.id} 
                        className={`user-item ${selectedUsers.find(u => u.id === user.id) ? 'selected' : ''}`}
                        onClick={() => handleSelectUser(user)}
                      >
                        <div className="user-info">
                          <span className="user-name">{user.name}</span>
                          <span className="user-email">{user.email}</span>
                        </div>
                        <span className="user-category">{user.category}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Template Selection */}
            <div className="form-group">
              <label>Template</label>
              <select 
                className="template-select"
                value={emailForm.template}
                onChange={(e) => handleTemplateChange(e.target.value)}
              >
                <option value="general">General Message</option>
                <option value="reminder">Interview Reminder</option>
                <option value="welcome">Welcome Email</option>
                <option value="payment">Payment Confirmation</option>
                <option value="feedback">Feedback Request</option>
              </select>
            </div>

            {/* Subject */}
            <div className="form-group">
              <label>Subject <span className="required">*</span></label>
              <input
                type="text"
                value={emailForm.subject}
                onChange={(e) => setEmailForm({...emailForm, subject: e.target.value})}
                placeholder="Enter email subject"
                className="subject-input"
              />
            </div>

            {/* Message */}
            <div className="form-group">
              <label>Message <span className="required">*</span></label>
              <textarea
                value={emailForm.message}
                onChange={(e) => setEmailForm({...emailForm, message: e.target.value})}
                placeholder="Type your message here..."
                rows="8"
                className="message-input"
              />
              <div className="message-tools">
                <button className="tool-btn" onClick={() => insertVariable('[Name]')}>
                  📌 Insert Name
                </button>
                <button className="tool-btn" onClick={() => insertVariable('[Date]')}>
                  📅 Insert Date
                </button>
                <button className="tool-btn" onClick={() => insertVariable('[Domain]')}>
                  🎯 Insert Domain
                </button>
                <button className="tool-btn" onClick={() => insertVariable('[Plan]')}>
                  💰 Insert Plan
                </button>
                <span className="char-count">{emailForm.message.length}/5000</span>
              </div>
            </div>

            {/* Additional Options */}
            <div className="additional-options">
              <div className="option-group">
                <label>Priority</label>
                <select
                  value={emailForm.priority}
                  onChange={(e) => setEmailForm({...emailForm, priority: e.target.value})}
                >
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div className="option-group">
                <label>Schedule (Optional)</label>
                <input
                  type="datetime-local"
                  value={emailForm.scheduleDate}
                  onChange={(e) => setEmailForm({...emailForm, scheduleDate: e.target.value})}
                />
              </div>

              <div className="option-group">
                <label>Attachments</label>
                <input
                  type="file"
                  multiple
                  onChange={(e) => setEmailForm({...emailForm, attachments: [...e.target.files]})}
                  className="file-input"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="compose-actions">
              <button className="btn cancel-btn" onClick={() => navigate('/dashboard')}>
                Cancel
              </button>
              <button className="btn draft-btn" onClick={() => alert('Saved as draft')}>
                💾 Save Draft
              </button>
              <button className="btn schedule-btn" onClick={handleScheduleEmail}>
                📅 Schedule
              </button>
              <button className="btn send-btn" onClick={handleSendEmail}>
                📤 Send Now
              </button>
            </div>
          </div>

          {/* Preview Panel */}
          <div className="preview-panel">
            <h3>Preview</h3>
            <div className="email-preview">
              <div className="preview-header">
                <div className="preview-field">
                  <span className="preview-label">To:</span>
                  <span className="preview-value">
                    {emailForm.to.length > 0 ? emailForm.to.join(', ') : 'No recipients selected'}
                  </span>
                </div>
                <div className="preview-field">
                  <span className="preview-label">Subject:</span>
                  <span className="preview-value">{emailForm.subject || 'No subject'}</span>
                </div>
                <div className="preview-field">
                  <span className="preview-label">Priority:</span>
                  <span className={`preview-priority ${emailForm.priority}`}>
                    {emailForm.priority.charAt(0).toUpperCase() + emailForm.priority.slice(1)}
                  </span>
                </div>
              </div>
              <div className="preview-body">
                {emailForm.message || 'Type your message to see preview'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sent Emails Tab */}
      {activeTab === 'sent' && (
        <div className="sent-emails">
          <div className="sent-header">
            <h3>Sent Emails History</h3>
            <div className="sent-filters">
              <input 
                type="text" 
                placeholder="Search emails..." 
                className="search-sent" 
              />
              <select className="filter-status">
                <option value="all">All Status</option>
                <option value="delivered">Delivered</option>
                <option value="opened">Opened</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>

          <table className="sent-table">
            <thead>
              <tr>
                <th>To</th>
                <th>Subject</th>
                <th>Sent At</th>
                <th>Status</th>
                <th>Opens</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sentEmails.map(email => (
                <tr key={email.id}>
                  <td>{Array.isArray(email.to) ? email.to.join(', ') : (email.to || '')}</td>
                  <td>{email.subject}</td>
                  <td>{email.sentAt}</td>
                  <td>
                    <span className={`status-badge ${email.status}`}>
                      {email.status}
                    </span>
                  </td>
                  <td>{email.opens}</td>
                  <td>
                    <button 
                      className="action-icon-btn" 
                      title="View Details"
                      onClick={() => alert(`Email Details:\n\nTo: ${Array.isArray(email.to) ? email.to.join(', ') : email.to}\nSubject: ${email.subject}\nSent: ${email.sentAt}\nStatus: ${email.status}\nOpens: ${email.opens}`)}
                    >
                      👁️
                    </button>
                    <button 
                      className="action-icon-btn" 
                      title="Reply"
                      onClick={() => handleReply(email)}
                    >
                      ↩️
                    </button>
                    <button 
                      className="action-icon-btn" 
                      title="Resend"
                      onClick={() => {
                        if (window.confirm(`Resend "${email.subject}" to ${Array.isArray(email.to) ? email.to.join(', ') : email.to}?`)) {
                          alert("Email resent successfully!");
                        }
                      }}
                    >
                      🔄
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Templates Tab */}
      {activeTab === 'templates' && (
        <div className="templates-container">
          <div className="templates-header">
            <h3>Email Templates</h3>
            <button className="create-template-btn" onClick={() => {
              const templateName = prompt("Enter template name:");
              if (templateName) {
                alert("Template created successfully!");
              }
            }}>
              + Create New Template
            </button>
          </div>
          
          <div className="templates-grid">
            {Object.entries(templates).map(([key, template]) => (
              <div key={key} className="template-card">
                <div className="template-card-header">
                  <h4>{template.name || template.subject}</h4>
                  <div className="template-actions">
                    <button 
                      className="icon-btn" 
                      title="Use Template"
                      onClick={() => {
                        handleTemplateChange(key);
                        setActiveTab('compose');
                      }}
                    >
                      ✏️
                    </button>
                    <button 
                      className="icon-btn" 
                      title="Edit"
                      onClick={() => {
                        setEmailForm({
                          ...emailForm,
                          subject: template.subject,
                          message: template.message
                        });
                        setActiveTab('compose');
                      }}
                    >
                      📝
                    </button>
                    <button 
                      className="icon-btn" 
                      title="Delete"
                      onClick={() => {
                        if (key === 'general' || key === 'reminder' || key === 'welcome' || 
                            key === 'payment' || key === 'feedback') {
                          alert("Cannot delete default template");
                        } else {
                          if (window.confirm("Delete this template?")) {
                            alert("Template deleted");
                          }
                        }
                      }}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                <p className="template-preview">{template.message.substring(0, 100)}...</p>
                <div className="template-tags">
                  {template.tags && template.tags.map(tag => (
                    <span key={tag} className="template-tag">{tag}</span>
                  ))}
                </div>
                <button 
                  className="use-template-btn"
                  onClick={() => {
                    handleTemplateChange(key);
                    setActiveTab('compose');
                  }}
                >
                  Use This Template
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="analytics-dashboard">
          <div className="analytics-stats">
            <div className="stat-card">
              <span className="stat-label">Total Emails Sent</span>
              <span className="stat-value">{analytics.totalEmailsSent ?? "1,247"}</span>
              <span className="stat-trend positive">↑ 12%</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Open Rate</span>
              <span className="stat-value">{analytics.openRate ?? "68%"}</span>
              <span className="stat-trend positive">↑ 5%</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Click Rate</span>
              <span className="stat-value">{analytics.clickRate ?? "42%"}</span>
              <span className="stat-trend positive">↑ 3%</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Bounce Rate</span>
              <span className="stat-value">{analytics.bounceRate ?? "3%"}</span>
              <span className="stat-trend negative">↓ 1%</span>
            </div>
          </div>

          <div className="analytics-charts">
            <div className="chart-container">
              <div className="mock-chart">
                <div className="chart-bars">
                </div>
                <div className="chart-legend">
                </div>
              </div>
            </div>
          </div>          
        </div>
      )}
    </div>
  );
}

export default Notifications;