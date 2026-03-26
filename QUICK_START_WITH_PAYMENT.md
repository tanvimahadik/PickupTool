# Quick Start Guide - Interview System with Payment Integration

## Prerequisites

- Node.js (v16 or higher)
- Python 3.8+
- npm or yarn

## Installation Steps

### 1. Install Backend Dependencies

```bash
cd Website-react/backend
npm install
```

This will install all required packages including the newly added `axios` for payment proxy.

### 2. Install Payment Backend Dependencies

```bash
cd ../../payment/payment
pip install -r requirements.txt
```

### 3. Configure Environment Variables

#### Payment Backend
Create/edit `payment/payment/.env`:
```env
SECRET_KEY=your-secret-key-here
DATABASE_URL=sqlite:///payment_status.db
RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXXXXXXXXXXXX
RAZORPAY_KEY_SECRET=your_razorpay_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123
```

#### Main Backend
Ensure `Website-react/backend/.env` has:
```env
PAYMENT_BACKEND_URL=http://localhost:5001
AWS_REGION=your-region
AWS_ACCESS_KEY=your-key
AWS_SECRET_KEY=your-secret
AWS_BUCKET_NAME=your-bucket
```

### 4. Initialize Databases

Both databases will be created automatically on first run.

## Running the System

### Option 1: Automated Startup (Windows)

```bash
cd Website-react
start-with-payment.bat
```

This will open 3 terminal windows:
- Payment Backend (Port 5001)
- Main Backend (Port 5000)
- React Frontend (Port 3000)

### Option 2: Manual Startup

**Terminal 1 - Payment Backend:**
```bash
cd payment/payment
python run.py
```

**Terminal 2 - Main Backend:**
```bash
cd Website-react/backend
node server.js
```

**Terminal 3 - React Frontend:**
```bash
cd Website-react/cipt-frontend
npm start
```

## Testing the Integration

### 1. Register a New User

1. Open http://localhost:3000
2. Click "Login" → "Create account"
3. Fill in:
   - Username: testuser2
   - Email: test2@example.com
   - Password: Test@123
4. Click "Register"
5. You'll be redirected to the subscription page

### 2. Select a Subscription Plan

1. Choose any plan (e.g., "Individual Yearly - ₹500")
2. Select payment method:
   - **QR Code**: A QR code will be displayed
   - **UPI ID**: Enter your UPI ID
3. Click "Pay ₹500"

### 3. Payment Confirmation

In demo mode (when Razorpay credentials are not configured):
- Payment will be simulated
- QR code will be generated
- System will wait for confirmation

In production mode:
- Real Razorpay payment gateway will be used
- Scan QR code with any UPI app
- Payment status will be tracked

### 4. Login

1. After successful payment, you'll be redirected to login
2. Enter your credentials
3. You should be logged in successfully

### 5. Test Subscription Validation

Try logging in with a user without subscription:
1. Use the default test user: `testuser` / `testpass`
2. You should see: "No active subscription. Please purchase a subscription plan."

## Subscription Plans

| Plan | Price | Duration | Features |
|------|-------|----------|----------|
| Individual Monthly | ₹70 | 30 days | Full interview analysis, PDF reports |
| Individual Yearly | ₹500 | 365 days | All features + Priority support |
| Coach Yearly | ₹600 | 365 days | Multiple students, Advanced analytics |
| Organization Yearly | ₹300/user | 365 days | Bulk management, Custom reports |

## Verifying Subscription Status

### Check User Info
```bash
curl http://localhost:5000/user-info \
  -H "Cookie: your-session-cookie"
```

### Check Database
```bash
# SQLite - Main Backend
sqlite3 Website-react/backend/users.db
SELECT username, subscription_status, subscription_plan, subscription_expiry FROM users;

# SQLite - Payment Backend
sqlite3 payment/payment/instance/payment_status.db
SELECT name, email, subscription_status, subscription_expiry FROM student;
```

## Troubleshooting

### Payment Backend Not Starting
```bash
# Check if port 5001 is available
netstat -ano | findstr :5001

# Kill process if needed
taskkill /PID <process_id> /F
```

### Main Backend Not Starting
```bash
# Check if port 5000 is available
netstat -ano | findstr :5000

# Kill process if needed
taskkill /PID <process_id> /F
```

### CORS Errors
Ensure both backends have CORS configured:
- Payment backend: `app.py` has CORS enabled
- Main backend: `server.js` has CORS configured for `http://localhost:3000`

### Subscription Not Syncing
Check the payment proxy logs in main backend terminal for errors.

### Database Errors
Delete and recreate databases:
```bash
# Main backend
rm Website-react/backend/users.db

# Payment backend
rm payment/payment/instance/payment_status.db
```

Then restart the servers.

## API Testing

### Test Payment Order Creation
```bash
curl -X POST http://localhost:5000/api/payment/create_order \
  -H "Content-Type: application/json" \
  -d '{
    "payment_method": "qr_code",
    "plan_type": "individual_yearly",
    "amount": 500,
    "duration": 365,
    "username": "testuser",
    "email": "test@example.com"
  }'
```

### Test Payment Status
```bash
curl http://localhost:5000/api/payment/payment_status/1
```

### Test Login with Subscription
```bash
curl -X POST http://localhost:5000/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser2",
    "password": "Test@123"
  }'
```

## Production Deployment

### Security Checklist

- [ ] Change all default passwords
- [ ] Use environment variables for secrets
- [ ] Enable HTTPS for all endpoints
- [ ] Configure Razorpay production keys
- [ ] Implement password hashing (bcrypt)
- [ ] Set secure session cookies
- [ ] Enable webhook signature verification
- [ ] Set up database backups
- [ ] Configure rate limiting
- [ ] Enable logging and monitoring

### Environment Variables for Production

```env
NODE_ENV=production
PAYMENT_BACKEND_URL=https://payment.yourdomain.com
RAZORPAY_KEY_ID=rzp_live_XXXXXXXXXXXXXXXXXXXX
RAZORPAY_KEY_SECRET=your_production_secret
SESSION_SECRET=strong-random-secret
```

## Support

For detailed documentation, see:
- [Subscription Integration Guide](./SUBSCRIPTION_INTEGRATION_GUIDE.md)
- [Payment System README](../payment/payment/README.md)
- [Backend Startup Guide](./README_STARTUP.md)

## Next Steps

1. ✅ Test user registration with subscription
2. ✅ Test login with active subscription
3. ✅ Test login with expired subscription
4. ✅ Test protected routes (upload video)
5. ✅ Configure production Razorpay keys
6. ✅ Implement email notifications
7. ✅ Add subscription renewal reminders
8. ✅ Create admin dashboard for subscription management
