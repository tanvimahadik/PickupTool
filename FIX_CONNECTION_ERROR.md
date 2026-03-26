# Fix "Could Not Connect to Server" Error

## The Problem

You're getting a "could not connect to server" error because the backend server is not running.

## Quick Solution

### Step 1: Install Missing Dependency

Open **Command Prompt** (not PowerShell) as Administrator:

```cmd
cd "C:\Users\tanvi\OneDrive\Pictures\Documents\Desktop\Final\Website-react (6)\Website-react\backend"
npm install axios
```

### Step 2: Start the Backend Server

In the same Command Prompt:

```cmd
node server.js
```

**Keep this window open!** You should see:
```
✅ Users table ready
✅ Answers table already exists
🚀 Server running on http://localhost:5000
```

### Step 3: Start Payment Backend

Open a **new** Command Prompt:

```cmd
cd "C:\Users\tanvi\OneDrive\Pictures\Documents\Desktop\Final\Website-react (6)\payment\payment"
python run.py
```

**Keep this window open!** You should see:
```
* Running on http://127.0.0.1:5001
```

### Step 4: Start React Frontend

Open a **new** Command Prompt:

```cmd
cd "C:\Users\tanvi\OneDrive\Pictures\Documents\Desktop\Final\Website-react (6)\Website-react\cipt-frontend"
npm start
```

**Keep this window open!** Browser should open automatically to http://localhost:3000

## Alternative: Fix PowerShell (Optional)

If you prefer using PowerShell, run this command in PowerShell as Administrator:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Then you can use PowerShell normally.

## Verify It's Working

1. Open browser to http://localhost:3000
2. You should see the interview system home page
3. Click "Login" → "Create account"
4. Fill the form and click "Register"
5. You should be redirected to subscription plans page

## If You Still Get Errors

### Error: "Cannot find module 'axios'"

**Solution:**
```cmd
cd Website-react\backend
npm install
```

### Error: "Port 5000 is already in use"

**Solution:**
```cmd
netstat -ano | findstr :5000
```
Find the PID (last column), then:
```cmd
taskkill /PID <number> /F
```

### Error: "Python not found"

**Solution:**
Install Python from https://www.python.org/downloads/

### Error: "Module not found" (Python)

**Solution:**
```cmd
cd payment\payment
pip install -r requirements.txt
```

## Test Backend is Running

Open browser to: http://localhost:5000/test

You should see:
```json
{
  "status": "✅ Server is running",
  "timestamp": "..."
}
```

If you see this, the backend is working!

## Summary

**You need 3 Command Prompt windows open:**

1. **Window 1:** Backend server (port 5000)
   ```cmd
   cd Website-react\backend
   node server.js
   ```

2. **Window 2:** Payment backend (port 5001)
   ```cmd
   cd payment\payment
   python run.py
   ```

3. **Window 3:** React frontend (port 3000)
   ```cmd
   cd Website-react\cipt-frontend
   npm start
   ```

**All 3 must be running at the same time!**

## Quick Start Script

Instead of opening 3 windows manually, you can use:

```cmd
cd Website-react
start-with-payment.bat
```

This will open all 3 windows automatically.

## Still Not Working?

Check these:

1. ✅ Node.js installed? Run: `node --version`
2. ✅ Python installed? Run: `python --version`
3. ✅ In correct directory? Check path in Command Prompt
4. ✅ All 3 services running? Check all 3 windows
5. ✅ No errors in windows? Read error messages carefully

## Common Mistakes

❌ **Closing the Command Prompt windows** - Keep them open!
❌ **Using PowerShell without fixing execution policy** - Use Command Prompt instead
❌ **Not installing axios** - Run `npm install axios` first
❌ **Wrong directory** - Make sure you're in the correct folder
❌ **Only starting 1 or 2 services** - You need all 3 running!

## Success Checklist

- [ ] Backend running on port 5000
- [ ] Payment backend running on port 5001
- [ ] Frontend running on port 3000
- [ ] Can access http://localhost:3000 in browser
- [ ] No errors in any Command Prompt window
- [ ] Can see login/register page

If all checked, you're good to go! 🎉
