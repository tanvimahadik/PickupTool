// Determine API base URL
// If VITE_API_URL is set, use it
// Otherwise, if running on localhost, use localhost:5000
// Otherwise, use network IP (detect from current hostname)
const getAPIBase = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  // If running on localhost, use localhost backend
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return "http://localhost:5000";
  }
  
  // If running on network, use same IP but port 5000
  // This handles any network IP (192.168.1.3, 192.168.1.6, etc.)
  return `http://${window.location.hostname}:5000`;
};

export const API_BASE = getAPIBase();

// Log which API base is being used
console.log(`🌐 API_BASE initialized: ${API_BASE}`);
console.log(`   Running on: ${window.location.hostname}:${window.location.port}`);

/** 
 * Refetch sheet data every 10 minutes to avoid quota limits
 * Google Sheets API: 60 requests/minute per user
 * With 10-minute interval = 1.8 req/min (well under limit)
 */
export const REFETCH_INTERVAL_MS = 600000; // 10 minutes

// Cache for sheet data to reduce API calls
const sheetCache = new Map();
const cacheTimestamps = new Map();
const CACHE_DURATION_MS = 600000; // 10 minutes - match refresh interval

// Track pending requests to prevent duplicate API calls
const pendingRequests = new Map();

export async function fetchSheet(sheetName) {
  // Check cache first
  const now = Date.now();
  const cached = sheetCache.get(sheetName);
  const timestamp = cacheTimestamps.get(sheetName);
  
  if (cached && timestamp && (now - timestamp) < CACHE_DURATION_MS) {
    console.log(`📦 [${sheetName}] Using cached data (${Math.round((now - timestamp) / 1000)}s old)`);
    return cached;
  }

  // If request is already pending, wait for it instead of making duplicate
  if (pendingRequests.has(sheetName)) {
    console.log(`⏳ [${sheetName}] Request already pending, waiting...`);
    return pendingRequests.get(sheetName);
  }

  // Create the fetch promise
  const fetchPromise = (async () => {
    try {
      const url = `${API_BASE}/api/sheet/${encodeURIComponent(sheetName)}`;
      console.log(`🔄 [${sheetName}] Fetching from ${url}...`);
      const res = await fetch(url, {
        headers: {
          'X-Admin-Portal': 'true'
        },
        credentials: 'include'
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error || `Failed to fetch ${sheetName}`);
      }
      
      const data = await res.json();
      console.log(`✅ [${sheetName}] Received ${data.length} rows:`, data);
      
      // Cache the result
      sheetCache.set(sheetName, data);
      cacheTimestamps.set(sheetName, now);
      
      return data;
    } catch (error) {
      console.error(`❌ [${sheetName}] Error:`, error.message);
      throw error;
    } finally {
      // Remove from pending requests
      pendingRequests.delete(sheetName);
    }
  })();

  // Store the pending request
  pendingRequests.set(sheetName, fetchPromise);
  
  return fetchPromise;
}

export async function fetchSheetStatus() {
  const res = await fetch(`${API_BASE}/api/sheet-status`, {
    headers: {
      'X-Admin-Portal': 'true'
    },
    credentials: 'include'
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok && data.ok, ...data };
}

// Clear cache function for manual refresh
export function clearSheetCache() {
  sheetCache.clear();
  cacheTimestamps.clear();
  pendingRequests.clear();
}
