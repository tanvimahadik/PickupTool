# Google Sheet Setup for Admin Portal

## 1. Get a Google API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Create a project or select an existing one.
3. Enable the **Google Sheets API**:
   - APIs & Services → Library → search "Google Sheets API" → Enable.
4. Create credentials:
   - APIs & Services → Credentials → Create Credentials → API Key.
5. Copy the API key and add it to `.env`:
   ```
   GOOGLE_API_KEY=your_api_key_here
   ```

## 2. Share Your Sheet

1. Open your Google Sheet: [https://docs.google.com/spreadsheets/d/1FjlAhgH9JIXPysyRMYdkhAxRKXIdKxHg/edit](https://docs.google.com/spreadsheets/d/1FjlAhgH9JIXPysyRMYdkhAxRKXIdKxHg/edit)
2. Click **Share**.
3. Set access to **Anyone with the link can view** (so the API key can read it).

## 3. Tab names must match exactly

The app reads sheets by **exact tab name** (no spaces, correct spelling). If names don’t match, you’ll see **“Using offline data”** on the Dashboard and values will stay static.

**Option A – Easiest:** Import the Excel file so tab names are correct:
1. Run `npm run sheet` to generate `AdminPortal_SheetData.xlsx`.
2. In Google Drive: Upload the file → Open with Google Sheets. All tabs will have the right names and sample data.

**Option B – Manual:** In your sheet, double‑click each tab at the bottom and rename to **exactly**:

| Tab name (exact)     | Tab name (exact)        |
|----------------------|-------------------------|
| Admins               | ReportUsers             |
| DashboardStats       | ReportInterviews        |
| RecentActivity       | NotificationUsers       |
| TopPerformers        | SentEmails              |
| DomainPerformance    | EmailTemplates         |
| Users                | EmailAnalytics          |
| Interviews           | PricingPlans            |
| Recordings           | GlobalPricingFeatures   |
| Domains              | AppConfig               |

Example: use **DashboardStats** (one word), not “Dashboard Stats”. See `GOOGLE_SHEET_COLUMNS.md` for column headers.

## 4. Run the App

1. Add `GOOGLE_API_KEY` to `.env`.
2. Start the server: `npm run server`
3. Start the frontend: `npm run dev`

If `GOOGLE_API_KEY` is missing, the app uses fallback (hardcoded) data.
