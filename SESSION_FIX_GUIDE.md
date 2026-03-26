# Session Management Fix Guide

## Issue: Session Lost After Navigation

The session is being lost when navigating between pages. This has been fixed with the following changes:

## Changes Made:

### 1. **Session Store Added**
- Using `session-file-store` to persist sessions to disk
- Sessions are now saved in `backend/sessions/` folder
- Sessions persist even if server restarts

### 2. **Session Configuration Enhanced**
```javascript
- Added session store for persistence
- Custom session name: 'interview.sid'
- Session TTL: 24 hours
- Auto cleanup of expired sessions
```

### 3. **Login Endpoint Fixed**
- Session is now explicitly saved before sending response
- Added session ID logging for debugging
- Ensures session is written to store before redirect

### 4. **Debug Middleware Added**
- Logs every request with session info
- Shows session ID and login status
- Helps identify session issues

## How to Test:

### Step 1: Restart Backend Server
```bash
# Stop the current backend server (Ctrl+C)
cd backend
npm start
```

### Step 2: Clear Browser Data
1. Open browser DevTools (F12)
2. Go to Application tab
3. Clear Storage → Clear site data
4. Or use Incognito/Private window

### Step 3: Test Login Flow
1. Go to http://localhost:3000
2. Login with your credentials
3. Navigate to Skills page
4. Click on Profile
5. Should NOT ask for login again

### Step 4: Check Backend Logs
Watch the backend terminal for:
```
🔐 Login attempt for: username
✅ Login successful for username, session saved
📝 Session ID: xxxxx
```

Then when you navigate:
```
📍 GET /check-session
🔑 Session ID: xxxxx (should be same)
👤 Logged in: Yes
👤 Username: username
✅ Session valid for username
```

## Verify Session Persistence:

### Check Session Files:
```bash
cd backend/sessions
dir
```

You should see session files like: `xxxxx.json`

### Check Session Content:
```bash
type backend\sessions\*.json
```

Should show:
```json
{
  "cookie": {...},
  "loggedIn": true,
  "username": "your-username"
}
```

## Common Issues & Fixes:

### Issue 1: Session Still Lost
**Cause:** Browser not sending cookies

**Fix:**
1. Check CORS settings in backend
2. Ensure `credentials: 'include'` in all fetch calls
3. Clear browser cache and cookies

### Issue 2: Different Session IDs
**Cause:** New session created on each request

**Fix:**
1. Check if `session-file-store` is installed:
   ```bash
   cd backend
   npm list session-file-store
   ```
2. If not installed:
   ```bash
   npm install session-file-store
   ```

### Issue 3: Session Files Not Created
**Cause:** Permissions or path issue

**Fix:**
```bash
# Create sessions directory manually
cd backend
mkdir sessions
```

### Issue 4: CORS Blocking Cookies
**Cause:** CORS not configured for credentials

**Fix:** Already configured in server.js:
```javascript
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));
```

## Frontend Verification:

All fetch calls should have `credentials: 'include'`:

```javascript
fetch('http://localhost:5000/api/endpoint', {
  credentials: 'include'  // ✅ This is required!
})
```

## Debug Checklist:

- [ ] Backend server restarted
- [ ] Browser cache cleared
- [ ] Login successful (check backend logs)
- [ ] Session ID logged
- [ ] Session file created in `backend/sessions/`
- [ ] Same session ID on subsequent requests
- [ ] Profile page loads without login prompt

## Still Having Issues?

### Enable Detailed Logging:

In `backend/server.js`, the debug middleware now logs:
- Every request path
- Session ID for each request
- Login status
- Username if logged in

Watch these logs to see where the session is lost.

### Test Session Manually:

```bash
# Login and get cookie
curl -c cookies.txt -X POST http://localhost:5000/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"testpass"}'

# Check session with cookie
curl -b cookies.txt http://localhost:5000/check-session
```

Should return:
```json
{
  "loggedIn": true,
  "username": "testuser",
  "email": "..."
}
```

## Expected Behavior:

1. ✅ Login once
2. ✅ Navigate to any page
3. ✅ Session persists
4. ✅ Profile loads without re-login
5. ✅ Session lasts 24 hours
6. ✅ Session survives server restart

## Notes:

- Sessions are stored in `backend/sessions/` folder
- Each session is a JSON file
- Sessions auto-expire after 24 hours
- Old sessions are cleaned up automatically
- Session ID is sent via cookie named `interview.sid`
