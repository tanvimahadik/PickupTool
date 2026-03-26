# Install Dependencies for Payment Integration

## Backend Dependencies

The payment integration requires the `axios` package for making HTTP requests to the payment backend.

### Install Command

```bash
cd Website-react/backend
npm install axios
```

Or if you prefer to install all dependencies:

```bash
cd Website-react/backend
npm install
```

This will install:
- `axios@^1.6.0` - HTTP client for payment proxy
- All other existing dependencies

## Verify Installation

After installation, verify that axios is listed in your `node_modules`:

```bash
ls node_modules | grep axios
```

Or check the package.json:

```bash
cat package.json | grep axios
```

You should see:
```json
"axios": "^1.6.0"
```

## Frontend Dependencies

No new frontend dependencies are required. The subscription page uses only React and existing packages.

## Payment Backend Dependencies

If you haven't already installed the payment backend dependencies:

```bash
cd payment/payment
pip install -r requirements.txt
```

This will install:
- Flask
- Flask-SQLAlchemy
- Flask-Login
- Razorpay
- QRCode
- python-dotenv
- And other required packages

## Troubleshooting

### Issue: npm install fails

**Solution 1:** Clear npm cache
```bash
npm cache clean --force
npm install
```

**Solution 2:** Delete node_modules and reinstall
```bash
rm -rf node_modules package-lock.json
npm install
```

### Issue: axios not found after installation

**Solution:** Restart the backend server
```bash
# Stop the server (Ctrl+C)
# Start again
node server.js
```

### Issue: Python packages fail to install

**Solution:** Use a virtual environment
```bash
cd payment/payment
python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # Linux/Mac
pip install -r requirements.txt
```

## Complete Installation Checklist

- [ ] Install backend dependencies (`npm install` in Website-react/backend)
- [ ] Verify axios is installed
- [ ] Install payment backend dependencies (`pip install -r requirements.txt`)
- [ ] Configure .env files for both backends
- [ ] Test backend startup (node server.js)
- [ ] Test payment backend startup (python run.py)
- [ ] Test frontend startup (npm start in cipt-frontend)

## Ready to Start

Once all dependencies are installed, you can start the system:

```bash
# Option 1: Use the automated script
cd Website-react
start-with-payment.bat

# Option 2: Start manually (3 terminals)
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

## Next Steps

After installation, refer to:
- [Quick Start Guide](./QUICK_START_WITH_PAYMENT.md) - For testing the system
- [Integration Guide](./SUBSCRIPTION_INTEGRATION_GUIDE.md) - For detailed documentation
