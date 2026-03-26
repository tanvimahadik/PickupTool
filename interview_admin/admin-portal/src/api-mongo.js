// MongoDB API endpoints for admin portal
const getAPIBase = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  // Always use localhost:5000 for development
  return "http://localhost:5000";
};

export const API_BASE = getAPIBase();

console.log(`🌐 MongoDB API_BASE initialized: ${API_BASE}`);
console.log(`🌐 Current hostname: ${window.location.hostname}`);
console.log(`🌐 Current port: ${window.location.port}`);

// Helper function to get admin headers
function getAdminHeaders() {
  return {
    'Content-Type': 'application/json'
  };
}

// Test backend connectivity
export async function testBackendConnection() {
  try {
    const url = `${API_BASE}/test`;
    console.log(`🧪 Testing backend connection to: ${url}`);
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      console.log(`✅ Backend is reachable:`, data);
      return true;
    } else {
      console.error(`❌ Backend returned status: ${res.status}`);
      return false;
    }
  } catch (error) {
    console.error(`❌ Cannot reach backend at ${API_BASE}:`, error.message);
    return false;
  }
}

// Fetch dashboard statistics
export async function fetchDashboardStats() {
  try {
    const url = `${API_BASE}/api/admin/dashboard-stats`;
    console.log(`📡 Fetching dashboard stats from: ${url}`);
    const res = await fetch(url, {
      credentials: 'include',
      headers: getAdminHeaders()
    });
    console.log(`📡 Response status: ${res.status}`);
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      console.error('Dashboard stats error:', res.status, errorData);
      throw new Error(errorData.error || `Failed to fetch dashboard stats (${res.status})`);
    }
    const data = await res.json();
    console.log(`✅ Dashboard stats received:`, data);
    return data;
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    throw error;
  }
}

// Fetch all users
export async function fetchAllUsers() {
  try {
    const res = await fetch(`${API_BASE}/api/admin/users`, {
      credentials: 'include',
      headers: getAdminHeaders()
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      console.error('Users error:', res.status, errorData);
      throw new Error(errorData.error || `Failed to fetch users (${res.status})`);
    }
    return await res.json();
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
}

// Fetch user details
export async function fetchUserDetails(username) {
  try {
    const res = await fetch(`${API_BASE}/api/admin/user/${username}`, {
      credentials: 'include',
      headers: getAdminHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch user details');
    return await res.json();
  } catch (error) {
    console.error('Error fetching user details:', error);
    throw error;
  }
}

// Fetch recent activity
export async function fetchRecentActivity() {
  try {
    const res = await fetch(`${API_BASE}/api/admin/recent-activity`, {
      credentials: 'include',
      headers: getAdminHeaders()
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      console.error('Recent activity error:', res.status, errorData);
      throw new Error(errorData.error || `Failed to fetch recent activity (${res.status})`);
    }
    return await res.json();
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    throw error;
  }
}

// Fetch top performers
export async function fetchTopPerformers() {
  try {
    const res = await fetch(`${API_BASE}/api/admin/top-performers`, {
      credentials: 'include',
      headers: getAdminHeaders()
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      console.error('Top performers error:', res.status, errorData);
      throw new Error(errorData.error || `Failed to fetch top performers (${res.status})`);
    }
    return await res.json();
  } catch (error) {
    console.error('Error fetching top performers:', error);
    throw error;
  }
}

// Fetch domain performance
export async function fetchDomainPerformance() {
  try {
    const res = await fetch(`${API_BASE}/api/admin/domain-performance`, {
      credentials: 'include',
      headers: getAdminHeaders()
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      console.error('Domain performance error:', res.status, errorData);
      throw new Error(errorData.error || `Failed to fetch domain performance (${res.status})`);
    }
    return await res.json();
  } catch (error) {
    console.error('Error fetching domain performance:', error);
    throw error;
  }
}

// Fetch subscription analytics
export async function fetchSubscriptionAnalytics() {
  try {
    const res = await fetch(`${API_BASE}/api/admin/subscription-analytics`, {
      credentials: 'include',
      headers: getAdminHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch subscription analytics');
    return await res.json();
  } catch (error) {
    console.error('Error fetching subscription analytics:', error);
    throw error;
  }
}

// Fetch user reports
export async function fetchUserReports(username) {
  try {
    const res = await fetch(`${API_BASE}/api/admin/user-reports/${username}`, {
      credentials: 'include',
      headers: getAdminHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch user reports');
    return await res.json();
  } catch (error) {
    console.error('Error fetching user reports:', error);
    throw error;
  }
}

// Download report PDF
export async function downloadReport(reportId, filename) {
  try {
    const res = await fetch(`${API_BASE}/api/admin/download-report/${reportId}`, {
      credentials: 'include',
      headers: getAdminHeaders()
    });
    if (!res.ok) throw new Error('Failed to download report');
    
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'report.pdf';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  } catch (error) {
    console.error('Error downloading report:', error);
    throw error;
  }
}
