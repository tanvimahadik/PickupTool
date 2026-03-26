# Troubleshooting Guide - Interview System

## Issue: "Login failed. Could not reach server."

This means the backend server is not running or not accessible.

### Quick Fix:

1. **Double-click `check-and-start-backend.bat`** in the root folder
2. Wait 5 seconds for the server to start
3. Try logging in again

### Manual Fix:

**Step 1: Stop any running servers**
```bash
# Kill processes on port 5000
npx kill-port 5000

# Kill processes on port 3000
npx kill-port 3000
```

**Step 2: Start Backend Server**
```bash
cd backend
npm start
```

You should see:
```
🚀 Server running on http://localhost:5000
✅ MongoDB Connected Successfully (if using MongoDB)
```

**Step 3: Start Frontend (in a new terminal)**
```bash
cd cipt-frontend
npm start
```

### Common Issues:

#### 1. Port 5000 Already in Use
```bash
# Windows
npx kill-port 5000

# Or find and kill the process
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

#### 2. Dependencies Not Installed
```bash
# Backend
cd backend
npm install

# Frontend
cd cipt-frontend
npm install
```

#### 3. Environment Variables Missing
Check if `backend/.env` exists with:
```env
AWS_REGION=your-region
AWS_ACCESS_KEY=your-key
AWS_SECRET_KEY=your-secret
AWS_BUCKET_NAME=your-bucket
PORT=5000
```

#### 4. Database Issues
```bash
# Check if users.db exists
cd backend
dir users.db

# If missing, the server will create it on first run
```

#### 5. CORS Issues
Make sure backend `server.js` has:
```javascript
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));
```

### Verify Backend is Running:

Open browser and go to:
- http://localhost:5000/test

You should see:
```json
{
  "status": "✅ Server is running",
  "timestamp": "..."
}
```

### Check Backend Logs:

Look at the Backend Server terminal window for errors:
- ✅ Green messages = Good
- ❌ Red messages = Errors (read them carefully)

### Test API Endpoints:

```bash
# Test server
curl http://localhost:5000/test

# Test session check
curl http://localhost:5000/check-session
```

### Still Not Working?

1. **Check Windows Firewall** - Allow Node.js
2. **Check Antivirus** - May block local servers
3. **Try Different Port** - Change PORT in `.env` to 5001
4. **Restart Computer** - Sometimes helps with port conflicts

### Get Detailed Logs:

```bash
cd backend
node server.js
```

Watch for any error messages and share them for help.

## Other Common Issues:

### Frontend Can't Connect to Backend

**Symptom:** Login button does nothing or shows network error

**Fix:** Check that:
1. Backend is running on port 5000
2. Frontend is running on port 3000
3. No CORS errors in browser console (F12)

### Database Locked Error

**Symptom:** "Database is locked" error

**Fix:**
```bash
cd backend
# Close all connections
taskkill /F /IM node.exe
# Restart server
npm start
```

### Python Script Errors

**Symptom:** Report generation fails

**Fix:**
```bash
# Check Python installation
python --version

# Install required packages
pip install opencv-python numpy matplotlib reportlab
```

### AWS S3 Upload Fails

**Symptom:** Video upload fails

**Fix:**
1. Check AWS credentials in `.env`
2. Verify S3 bucket exists
3. Check IAM permissions

## Need More Help?

1. Check browser console (F12) for errors
2. Check backend terminal for error messages
3. Check `backend/logs/` folder if it exists
4. Share error messages for specific help

## Quick Health Check:

Run this in PowerShell:
```powershell
# Check if backend is running
Test-NetConnection -ComputerName localhost -Port 5000

# Check if frontend is running
Test-NetConnection -ComputerName localhost -Port 3000
```

Both should return `TcpTestSucceeded : True`
