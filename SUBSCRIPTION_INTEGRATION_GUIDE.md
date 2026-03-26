# Subscription Payment Integration Guide

## Overview
This guide explains how the payment subscription system has been integrated with the main React website. Users must now purchase a subscription plan during registration and can only login if they have an active subscription.

## Architecture

### Components

1. **Payment Backend** (Port 5001)
   - Location: `payment/payment/`
   - Flask-based payment processing system
   - Handles Razorpay integration
   - Manages subscription plans and payment status

2. **Main Backend** (Port 5000)
   - Location: `Website-react/backend/`
   - Node.js/Express server
   - Handles user authentication and interview data
   - Proxies payment requests to payment backend

3. **React Frontend** (Port 3000)
   - Location: `Website-react/cipt-frontend/`
   - User interface for registration, login, and subscription selection

## Integration Flow

### Registration Flow

```
1. User fills registration form (Login.jsx)
   ↓
2. Validation passes → Redirect to Subscription Plans page
   ↓
3. User selects a subscription plan
   ↓
4. Payment order created via payment backend
   ↓
5. QR code displayed for payment
   ↓
6. System polls for payment confirmation
   ↓
7. On success → User registered with active subscription
   ↓
8. Redirect to login page
```

### Login Flow

```
1. User enters credentials
   ↓
2. Backend checks username/password
   ↓
3. Backend verifies subscription status and expiry
   ↓
4. If subscription active → Login successful
   ↓
5. If subscription inactive/expired → Login denied
```

## Database Schema Changes

### Users Table (SQLite)

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE,
  password TEXT,
  email TEXT,
  subscription_status TEXT DEFAULT 'inactive',
  subscription_plan TEXT,
  subscription_expiry DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Subscription Plans

| Plan ID | Name | Price (₹) | Duration (days) |
|---------|------|-----------|-----------------|
| individual_monthly | Individual Monthly | 70 | 30 |
| individual_yearly | Individual Yearly | 500 | 365 |
| coach_yearly | Coach Yearly | 600 | 365 |
| organization_yearly | Organization Yearly | 300 | 365 |

## API Endpoints

### Main Backend (Port 5000)

#### POST /register
Register a new user with subscription details.

**Request:**
```json
{
  "username": "string",
  "password": "string",
  "email": "string",
  "subscription_status": "active",
  "plan_type": "individual_yearly"
}
```

**Response:**
```json
{
  "success": true
}
```

#### POST /login
Login with subscription validation.

**Request:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response (Success):**
```json
{
  "success": true,
  "username": "string"
}
```

**Response (No Subscription):**
```json
{
  "success": false,
  "error": "No active subscription. Please purchase a subscription plan.",
  "needsSubscription": true
}
```

#### GET /user-info
Get user information including subscription details.

**Response:**
```json
{
  "success": true,
  "user": {
    "username": "string",
    "email": "string",
    "subscriptionStatus": "active",
    "subscriptionPlan": "individual_yearly",
    "subscriptionExpiry": "2027-03-09T00:00:00.000Z",
    "daysUntilExpiry": 365
  }
}
```

### Payment Proxy Endpoints (Port 5000)

#### POST /api/payment/create_order
Create a payment order (proxied to payment backend).

**Request:**
```json
{
  "payment_method": "qr_code",
  "plan_type": "individual_yearly",
  "amount": 500,
  "duration": 365,
  "username": "string",
  "email": "string"
}
```

**Response:**
```json
{
  "success": true,
  "order_id": "string",
  "payment_id": 123,
  "qr_code": "base64_encoded_image"
}
```

#### GET /api/payment/payment_status/:paymentId
Check payment status (proxied to payment backend).

**Response:**
```json
{
  "status": "success" | "pending" | "failed"
}
```

#### POST /api/payment/sync-subscription
Sync subscription status from payment backend.

**Request:**
```json
{
  "username": "string",
  "email": "string",
  "subscription_status": "active",
  "plan_type": "individual_yearly",
  "subscription_expiry": "2027-03-09T00:00:00.000Z"
}
```

## Middleware

### checkSubscription
Middleware to protect routes that require active subscription.

```javascript
const checkSubscription = (req, res, next) => {
  // Checks if user has active subscription
  // Returns 403 if subscription expired/inactive
};
```

**Protected Routes:**
- POST /upload-answer
- POST /generate-report
- GET /user-sessions
- GET /session-answers/:sessionId

## Setup Instructions

### 1. Install Dependencies

```bash
# Main backend
cd Website-react/backend
npm install axios

# Payment backend
cd ../../payment/payment
pip install -r requirements.txt
```

### 2. Configure Environment Variables

**Payment Backend (.env):**
```env
SECRET_KEY=your-secret-key
DATABASE_URL=sqlite:///payment_status.db
RAZORPAY_KEY_ID=your-razorpay-key
RAZORPAY_KEY_SECRET=your-razorpay-secret
RAZORPAY_WEBHOOK_SECRET=your-webhook-secret
```

**Main Backend (.env):**
```env
PAYMENT_BACKEND_URL=http://localhost:5001
AWS_REGION=your-region
AWS_ACCESS_KEY=your-key
AWS_SECRET_KEY=your-secret
AWS_BUCKET_NAME=your-bucket
```

### 3. Start Services

```bash
# Terminal 1: Payment Backend
cd payment/payment
python run.py

# Terminal 2: Main Backend
cd Website-react/backend
node server.js

# Terminal 3: React Frontend
cd Website-react/cipt-frontend
npm start
```

## Testing

### Test User Registration with Subscription

1. Navigate to http://localhost:3000/login
2. Click "Create account"
3. Fill in registration details
4. Click "Register" → Redirected to subscription page
5. Select a plan
6. Choose payment method (QR Code or UPI)
7. Complete payment (in demo mode, payment auto-succeeds)
8. User registered with active subscription
9. Login with credentials

### Test Login with Expired Subscription

1. Manually update user in database:
```sql
UPDATE users 
SET subscription_expiry = '2020-01-01' 
WHERE username = 'testuser';
```

2. Try to login → Should be denied with subscription error

### Test Protected Routes

1. Login with active subscription
2. Try to upload interview video → Should work
3. Logout and try same action → Should be denied

## Troubleshooting

### Issue: Payment backend not accessible
**Solution:** Ensure payment backend is running on port 5001

### Issue: CORS errors
**Solution:** Check CORS configuration in both backends

### Issue: Subscription not syncing
**Solution:** Check payment proxy routes and database connections

### Issue: QR code not displaying
**Solution:** Verify Razorpay credentials or use demo mode

## Security Considerations

1. **Password Hashing:** Currently using plain text (MUST implement bcrypt in production)
2. **Session Security:** Configure secure cookies for production
3. **Payment Validation:** Implement webhook signature verification
4. **SQL Injection:** Use parameterized queries (already implemented)
5. **HTTPS:** Use HTTPS in production for all endpoints

## Future Enhancements

1. **Subscription Renewal:** Add automatic renewal reminders
2. **Payment History:** Show payment history in user profile
3. **Multiple Payment Methods:** Add credit card, net banking
4. **Subscription Tiers:** Add more features per tier
5. **Admin Dashboard:** Manage subscriptions from admin panel
6. **Email Notifications:** Send subscription confirmation emails
7. **Grace Period:** Allow limited access after expiry

## Files Modified/Created

### Created:
- `Website-react/cipt-frontend/src/pages/SubscriptionPlans.jsx`
- `Website-react/backend/routes/payment-proxy.js`
- `Website-react/SUBSCRIPTION_INTEGRATION_GUIDE.md`

### Modified:
- `Website-react/cipt-frontend/src/pages/Login.jsx`
- `Website-react/cipt-frontend/src/App.js`
- `Website-react/backend/server.js`

## Support

For issues or questions, contact the development team or refer to:
- Payment system docs: `payment/payment/README.md`
- Main backend docs: `Website-react/README_STARTUP.md`
