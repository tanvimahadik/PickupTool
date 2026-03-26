/**
 * Fetch data from Google Sheet via Sheets API v4.
 * Requires: SPREADSHEET_ID and GOOGLE_API_KEY in .env
 * Sheet must be shared as "Anyone with the link can view".
 */

const REQUIRED_SHEET_NAMES = [
  "Admins", "DashboardStats", "RecentActivity", "TopPerformers", "DomainPerformance",
  "Users", "Interviews", "Recordings", "Domains", "ReportUsers", "ReportInterviews",
  "NotificationUsers", "SentEmails", "EmailTemplates", "EmailAnalytics",
  "PricingPlans", "GlobalPricingFeatures", "AppConfig",
];

export async function getSpreadsheetMeta() {
  const spreadsheetId = process.env.SPREADSHEET_ID;
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!spreadsheetId || !apiKey) {
    throw new Error("SPREADSHEET_ID and GOOGLE_API_KEY must be set in .env");
  }
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?key=${apiKey}`;
  const res = await fetch(url);
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Sheets API (${res.status}): ${err}`);
  }
  const data = await res.json();
  const sheetNames = (data.sheets || []).map((s) => (s.properties && s.properties.title) || "").filter(Boolean);
  return { sheetNames, required: REQUIRED_SHEET_NAMES };
}

export async function fetchSheet(sheetName) {
  const spreadsheetId = process.env.SPREADSHEET_ID;
  const apiKey = process.env.GOOGLE_API_KEY;

  if (!spreadsheetId) {
    throw new Error("SPREADSHEET_ID not configured in .env");
  }
  if (!apiKey) {
    throw new Error("GOOGLE_API_KEY not configured in .env");
  }

  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(sheetName)}?key=${apiKey}`;
  const res = await fetch(url);

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Sheets API error (${res.status}): ${err}`);
  }

  const data = await res.json();

  if (!data.values || data.values.length === 0) {
    return [];
  }

  const [headers, ...rows] = data.values;
  const normalizedHeaders = headers.map((h) => String(h || "").trim() || `col_${headers.indexOf(h)}`);

  return rows.map((row) => {
    const obj = {};
    normalizedHeaders.forEach((key, i) => {
      let val = row[i];
      if (val === "" || val === undefined) val = null;
      else if (!isNaN(val) && val !== "" && String(Number(val)) === String(val)) val = Number(val);
      obj[key] = val;
    });
    return obj;
  });
}
