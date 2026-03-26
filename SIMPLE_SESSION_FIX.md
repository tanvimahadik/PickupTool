# Simple Session Fix - Step by Step

## The Problem
Session is lost when navigating from Skills page to Profile page.

## The Solution

### Step 1: Stop Backend Server
In the backend server terminal window, press `Ctrl + C` to stop it.

### Step 2: Restart Backend
```bash
cd backend
npm start
```

Wait for:
```
✅ Server running on http://localhost:5000
```

### Step 3: Clear Browser Completely
**IMPORTANT:** You MUST clear browser data!

**Option A - Chrome/Edge:**
1. Press `F12` to open DevTools
2. Right-click the refresh button
3. Select "Empty Cache and Hard Reload"
4. Close DevTools
5. Press `Ctrl + Shift + Delete`
6. Select "Cookies and other site data"
7. Click "Clear data"

**Option B - Use Incognito (Easier):**
1. Press `Ctrl + Shift + N` (Chrome) or `Ctrl + Shift + P` (Firefox)
2. Go to `http://localhost:3000`
3. Test there

### Step 4: Test Login Flow
1. Go to http://localhost:3000
2. Login with your credentials
3. You should see Skills page
4. Click on your profile (top right)
5. Should load profile WITHOUT asking for login

### Step 5: Watch Backend Logs
In the backend terminal, you should see:

**When you login:**
```
🔐 Login attempt for: your-username
✅ Login successful for your-username, session saved
📝 Session ID: xxxxx
```

**When you navigate to profile:**
```
📍 GET /user-info
🔑 Session ID: xxxxx (SAME ID!)
👤 Logged in: Yes
👤 Username: your-username
```

**If Session ID is DIFFERENT, that's the problem!**

## What Changed:

1. ✅ `resave: true` - Forces session to be saved on every request
2. ✅ Enhanced CORS configuration
3. ✅ Session explicitly saved in login endpoint
4. ✅ Debug logging to track session

## Still Not Working?

### Check 1: Are cookies being sent?
1. Open DevTools (F12)
2. Go to Network tab
3. Click on any request to backend
4. Check "Request Headers"
5. Look for `Cookie: interview.sid=xxxxx`

If NO cookie, the problem is browser not sending it.

### Check 2: Is session ID changing?
Watch backend logs. If Session ID changes between requests, session is not persisting.

### Check 3: CORS error?
1. Open DevTools (F12)
2. Go to Console tab
3. Look for red CORS errors
4. If you see CORS errors, backend CORS config is wrong

## Quick Test:

Open browser console (F12) and run:
```javascript
fetch('http://localhost:5000/check-session', {
  credentials: 'include'
})
.then(r => r.json())
.then(d => console.log(d))
```

Should return:
```json
{
  "loggedIn": true,
  "username": "your-username",
  "email": "..."
}
```

If it returns `{"loggedIn": false}`, session is not working.

## Common Causes:

1. **Browser cache not cleared** - Old session data cached
2. **Backend not restarted** - Old code still running
3. **Cookies blocked** - Browser privacy settings
4. **Incognito mode** - Cookies cleared on close
5. **Different ports** - Frontend and backend on different domains

## The Nuclear Option:

If nothing works:

1. Stop backend (Ctrl+C)
2. Close ALL browser windows
3. Delete `backend/sessions` folder
4. Restart backend
5. Open NEW incognito window
6. Test again

## Expected Behavior:

✅ Login once
✅ Navigate anywhere
✅ Session persists
✅ No re-login required
✅ Session lasts 24 hours

## Debug Commands:

```bash
# Check if backend is running
curl http://localhost:5000/test

# Check session (after login)
curl -b cookies.txt http://localhost:5000/check-session
```
