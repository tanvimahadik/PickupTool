# Troubleshooting "Could Not Connect to Server" Error

## Quick Fix Steps

### Step 1: Check if Backend is Running

Open a new terminal and run:
```bash
cd Website-react/backend
node server.js
```

**Expected output:**
```
✅ Users table ready
✅ Answers table already exists
✅ Test user ready (testuser/testpass)
🚀 Server running on http://localhost:5000
```

**If you see errors:**
- Check the error message below for specific solutions

### Step 2: Check if Payment Backend is Running

Open another terminal and run:
```bash
cd payment/payment
python run.py
```

**Expected output:**
```
* Running on http://127.0.0.1:5001
```

### Step 3: Check if Frontend is Running

Open another terminal and run:
```bash
cd Website-react/cipt-frontend
npm start
```

**Expected output:**
```
Compiled successfully!
You can now view cipt-frontend in the browser.
Local: http://localhost:3000
```

## Common Errors and Solutions

### Error 1: "Cannot find module 'axios'"

**Solution:**
```bash
cd Website-react/backend
npm install axios
```

### Error 2: "Port 5000 is already in use"

**Solution:**
```bash
# Find the process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Or use a different port by editing backend/.env
PORT=5002
```

### Error 3: "Python module not found"

**Solution:**
```bash
cd payment/payment
pip install -r requirements.txt
```

### Error 4: "CORS error" in browser console

**Solution:**
Make sure backend is running on port 5000 and frontend on port 3000.

Check `backend/server.js` has:
```javascript
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));
```

### Error 5: "Database locked" or "Database error"

**Solution:**
```bash
# Close all terminals running the backend
# Delete the database file
cd Website-react/backend
del users.db

# Restart the backend (database will be recreated)
node server.js
```

### Error 6: "fetch failed" or "Network error"

**Cause:** Backend server is not running

**Solution:**
1. Make sure backend is running on port 5000
2. Check browser console for exact error
3. Try accessing http://localhost:5000/test directly in browser

## Step-by-Step Startup Guide

### Method 1: Automated (Recommended)

```bash
cd Website-react
diagnose-and-start.bat
```

This will:
- Check all prerequisites
- Install missing dependencies
- Start all services
- Show any errors

### Method 2: Manual

**Terminal 1 - Payment Backend:**
```bash
cd payment/payment
python run.py
```
Wait for: "Running on http://127.0.0.1:5001"

**Terminal 2 - Main Backend:**
```bash
cd Website-react/backend
node server.js
```
Wait for: "Server running on http://localhost:5000"

**Terminal 3 - React Frontend:**
```bash
cd Website-react/cipt-frontend
npm start
```
Wait for: "Compiled successfully!"

## Verify Services are Running

### Check Backend (Port 5000)
Open browser: http://localhost:5000/test

**Expected response:**
```json
{
  "status": "✅ Server is running",
  "session": {...},
  "timestamp": "2026-03-09T..."
}
```

### Check Payment Backend (Port 5001)
Open browser: http://localhost:5001/

**Expected:** Payment system home page

### Check Frontend (Port 3000)
Open browser: http://localhost:3000

**Expected:** Interview system home page

## Still Having Issues?

### Check Backend Logs

Look for errors in the terminal where you ran `node server.js`:

**Common issues:**
- `EADDRINUSE` → Port already in use
- `Cannot find module` → Missing dependency
- `Database error` → Database locked or corrupted
- `CORS error` → Wrong origin configuration

### Check Browser Console

Press F12 in browser and check Console tab:

**Common issues:**
- `Failed to fetch` → Backend not running
- `CORS error` → Backend CORS not configured
- `404 Not Found` → Wrong endpoint URL
- `401 Unauthorized` → Session issue

### Check Network Tab

Press F12 → Network tab → Try the action again

Look for:
- Red requests (failed)
- Status codes (200 = OK, 500 = Server error, 404 = Not found)
- Response preview (error messages)

## Environment Check

### Required Software

```bash
# Check Node.js (should be v16+)
node --version

# Check npm
npm --version

# Check Python (should be 3.8+)
python --version

# Check pip
pip --version
```

### Required Dependencies

**Backend:**
```bash
cd Website-react/backend
npm list axios
```
Should show: `axios@1.6.0` or similar

**Payment Backend:**
```bash
cd payment/payment
pip list | findstr Flask
pip list | findstr razorpay
```
Should show Flask and razorpay packages

## Clean Restart

If nothing works, try a clean restart:

```bash
# 1. Close all terminals

# 2. Kill all Node processes
taskkill /F /IM node.exe

# 3. Kill all Python processes
taskkill /F /IM python.exe

# 4. Delete node_modules and reinstall
cd Website-react/backend
rmdir /s /q node_modules
npm install

# 5. Start services one by one
# Terminal 1
cd payment/payment
python run.py

# Terminal 2
cd Website-react/backend
node server.js

# Terminal 3
cd Website-react/cipt-frontend
npm start
```

## Get Help

If you're still stuck:

1. **Check the error message** - Copy the exact error
2. **Check which service failed** - Backend, Payment Backend, or Frontend?
3. **Check the logs** - Look at terminal output
4. **Check browser console** - Press F12 and look for errors

### Provide This Information:

- Exact error message
- Which service is failing (backend/payment/frontend)
- Terminal output
- Browser console errors
- Node.js version
- Python version

## Quick Test Commands

```bash
# Test if backend is accessible
curl http://localhost:5000/test

# Test if payment backend is accessible
curl http://localhost:5001/

# Check what's running on ports
netstat -ano | findstr ":5000 :5001 :3000"
```

## Success Indicators

When everything is working:

✅ Terminal 1: "Running on http://127.0.0.1:5001"
✅ Terminal 2: "Server running on http://localhost:5000"
✅ Terminal 3: "Compiled successfully!"
✅ Browser: Can access http://localhost:3000
✅ No errors in browser console
✅ Can register and login

## Next Steps After Fixing

Once all services are running:

1. Open http://localhost:3000
2. Click "Login" → "Create account"
3. Fill registration form
4. Select subscription plan
5. Complete payment
6. Login with credentials

If you can complete these steps, the integration is working correctly!
