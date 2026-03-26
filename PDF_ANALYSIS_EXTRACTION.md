# PDF Report Analysis Extraction

## Overview
Since interview videos are stored on AWS S3 and not directly accessible, the system now extracts analysis data from the generated PDF reports in the `backend/professional_reports/` folder.

## How It Works

### 1. **PDF Report Parser**
- Scans `professional_reports/` folder for user's PDFs
- Extracts metadata (filename, date, size)
- Matches PDFs with database records by date
- Combines PDF info with database analysis results

### 2. **Data Sources**
The system uses TWO sources to build complete interview history:

**Source A: PDF Reports**
- Filename: `Username_Professional_Report_YYYYMMDD_HHMMSS.pdf`
- File size and creation date
- Report availability

**Source B: Database (answers table)**
- Session ID
- Domain/Subject
- Analysis results (scores)
- Question count
- Timestamps

### 3. **Data Flow**
```
User Profile Request
    ↓
Backend API: /api/user-interviews
    ↓
PDF Parser scans professional_reports/
    ↓
For each PDF:
    - Extract date from filename
    - Query database for matching session
    - Extract analysis scores from database
    - Combine PDF metadata + database scores
    ↓
Return complete interview history
```

## File Structure

### PDF Filename Format:
```
Username_Professional_Report_YYYYMMDD_HHMMSS.pdf
Example: Tanvi_Professional_Report_20260224_204138.pdf
```

### Extracted Information:
- **Username**: Tanvi
- **Date**: 2026-02-24
- **Time**: 20:41:38

## API Response Format

```json
{
  "interviews": [
    {
      "id": "session_id",
      "sessionId": "Interview123_20260224_204138",
      "filename": "Tanvi_Professional_Report_20260224_204138.pdf",
      "date": "2026-02-24",
      "domain": "Python",
      "duration": "15:32",
      "score": 85,
      "eyeContact": 82,
      "emotion": 76,
      "posture": 88,
      "totalQuestions": 10,
      "status": "completed",
      "source": "pdf_report"
    }
  ]
}
```

## Benefits

### ✅ No AWS Access Needed
- Videos stay on AWS S3
- Analysis extracted from PDFs
- No need to download videos

### ✅ Fast Performance
- PDFs are local
- Quick file system access
- No network latency

### ✅ Complete History
- All generated reports included
- Matches with database records
- Shows all past interviews

### ✅ Accurate Data
- Scores from actual analysis
- Timestamps from database
- Domain information preserved

## Current Implementation

### Files Created:
1. **`backend/parse-pdf-reports.js`** - PDF parser class
2. **Updated `/api/user-interviews`** - Uses PDF parser

### Features:
- Scans professional_reports folder
- Filters by username
- Sorts by date (newest first)
- Matches with database records
- Extracts analysis scores
- Calculates duration
- Returns complete interview history

## Example Usage

### Backend:
```javascript
const PDFReportParser = require('./parse-pdf-reports');
const parser = new PDFReportParser();

// Get all reports for a user
const reports = parser.getUserReports('Tanvi');

// Get complete analysis summary
const interviews = await parser.getUserAnalysisSummary('Tanvi', db);
```

### Frontend:
```javascript
// Fetch user interviews (automatically uses PDF parser)
fetch('http://localhost:5000/api/user-interviews', {
  credentials: 'include'
})
.then(r => r.json())
.then(data => {
  console.log('Interviews:', data.interviews);
});
```

## Data Matching Logic

### Step 1: Find PDFs
```
professional_reports/
├── Tanvi_Professional_Report_20260224_204138.pdf ✓
├── Tanvi_Professional_Report_20260223_235136.pdf ✓
└── testuser_Professional_Report_20260223_235440.pdf ✗
```

### Step 2: Extract Date
```
Filename: Tanvi_Professional_Report_20260224_204138.pdf
Date: 2026-02-24
```

### Step 3: Query Database
```sql
SELECT * FROM answers 
WHERE username = 'Tanvi' 
AND DATE(timestamp) = '2026-02-24'
GROUP BY session_id
```

### Step 4: Combine Data
```
PDF Metadata + Database Analysis = Complete Interview Record
```

## Advantages Over Video Access

| Aspect | Video Access | PDF Analysis |
|--------|-------------|--------------|
| Speed | Slow (AWS download) | Fast (local files) |
| Cost | AWS bandwidth | Free |
| Reliability | Network dependent | Always available |
| Data | Raw video | Processed analysis |
| Storage | Large files | Small PDFs |

## Future Enhancements

### Optional: PDF Text Extraction
If you want to extract text from PDFs:

```bash
npm install pdf-parse
```

Then the parser can read PDF content directly:
- Extract scores from PDF text
- Read recommendations
- Parse detailed analysis

### Current Approach:
- Uses database for scores (more reliable)
- PDFs provide metadata
- Best of both worlds

## Troubleshooting

### No Interviews Showing?

**Check 1: PDFs exist**
```bash
dir backend\professional_reports\*.pdf
```

**Check 2: Filenames correct**
Format: `Username_Professional_Report_YYYYMMDD_HHMMSS.pdf`

**Check 3: Database has data**
```sql
SELECT * FROM answers WHERE username = 'YourUsername';
```

**Check 4: Dates match**
PDF date should match database timestamp date

### Scores are Zero?

**Cause:** Database has no analysis_result

**Fix:** 
- Generate new report with analysis
- Or manually add analysis data to database

### Wrong User's Reports?

**Cause:** Username mismatch

**Fix:**
- Check username in session
- Verify PDF filename starts with correct username
- Usernames are case-sensitive

## Summary

✅ System now reads from PDF reports
✅ No need to access AWS videos
✅ Fast and reliable
✅ Complete interview history
✅ All analysis data preserved
✅ Works with existing PDFs

The profile page will now show all interviews based on the PDF reports in the `professional_reports` folder!
