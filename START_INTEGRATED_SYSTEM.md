# Start Integrated System - Quick Guide

## What Changed?
✅ Payment logic is now **integrated** into main backend
✅ You only need **2 services** (not 3!)
✅ **No CORS issues** anymore
✅ **No need** for payment backend (port 5001)

## Start the System

### Step 1: Install qrcode package (one time only)
```cmd
cd "C:\Users\tanvi\OneDrive\Pictures\Documents\Desktop\Final\Website-react (6)\Website-react\backend"
npm install qrcode
```

### Step 2: Start Main Backend
```cmd
cd "C:\Users\tanvi\OneDrive\Pictures\Documents\Desktop\Final\Website-react (6)\Website-react\backend"
node server.js
```

**Keep this window open!** You should see:
```
✅ Users table ready
✅ Payments table ready
✅ Payment API endpoints registered (integrated)
🚀 Server running on http://localhost:5000
```

### Step 3: Start React Frontend
Open a **new** Command Prompt:
```cmd
cd "C:\Users\tanvi\OneDrive\Pictures\Documents\Desktop\Final\Website-react (6)\Website-react\cipt-frontend"
npm start
```

**Keep this window open!** Browser opens to http://localhost:3000

### Step 4: Test It!
1. Go to http://localhost:3000
2. Click "Login" → "Create account"
3. Fill the form
4. Click "Register" → Subscription page appears
5. Toggle between Monthly/Yearly (for Individual plan)
6. Click on a plan to select it
7. Click "Generate QR Code"
8. QR code appears instantly! ✅
9. Click "Demo: Mark as Paid" button
10. Account created!
11. Login with your credentials

## That's It!

**Only 2 services needed:**
- ✅ Main Backend (Port 5000)
- ✅ React Frontend (Port 3000)

**You can STOP/DELETE the payment backend (Port 5001)** - it's no longer needed!

## Features

✅ **All subscription plans** - Monthly, Yearly, Coach, Organization
✅ **Toggle** - Switch between Monthly/Yearly for Individual
✅ **Back button** - Exit at any time
✅ **Demo payment** - Test without real money
✅ **No CORS errors** - Everything works smoothly
✅ **Mandatory subscription** - Can't register without payment

## Troubleshooting

### Error: "Cannot find module 'qrcode'"
**Solution:**
```cmd
cd Website-react\backend
npm install qrcode
```

### Error: "Could not connect to server"
**Solution:** Make sure main backend is running on port 5000

### QR code not appearing
**Solution:** Check browser console (F12) for errors

## Success Indicators

When everything works:
- ✅ Can see subscription plans
- ✅ Can toggle Monthly/Yearly
- ✅ Can select plans (they highlight)
- ✅ QR code generates instantly
- ✅ Back button works
- ✅ Demo payment button works
- ✅ Account created after "payment"
- ✅ Can login successfully

Enjoy your integrated system! 🎉
