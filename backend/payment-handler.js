// Payment Handler - Integrated into Main Backend
// This replaces the need for separate payment backend

const QRCode = require('qrcode');
const crypto = require('crypto');

// Payment configuration
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_XXXXXXXXXXXXXXXXXXXX';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'your_razorpay_secret';
const USE_DEMO_MODE = !RAZORPAY_KEY_ID || RAZORPAY_KEY_ID === 'rzp_test_XXXXXXXXXXXXXXXXXXXX';

// Plan configurations
const PLANS = {
  individual_monthly: { amount: 70, duration: 30, name: 'Individual Monthly' },
  individual_yearly: { amount: 500, duration: 365, name: 'Individual Yearly' },
  coach_yearly: { amount: 600, duration: 365, name: 'Coach Yearly' },
  organization_yearly: { amount: 300, duration: 365, name: 'Organization Yearly' },
  coach_pack: { amount: 2000, duration: 365, name: 'Coach Pack (50 Users)' },
  institute_pack: { amount: 250000, duration: 365, name: 'Institute Pack (1000 Users)' }
};

// Create payment order
async function createPaymentOrder(req, res) {
  try {
    console.log('=== CREATE PAYMENT ORDER ===');
    const { payment_method, plan_type, username, email } = req.body;
    
    // Validate plan
    const plan = PLANS[plan_type];
    if (!plan) {
      return res.status(400).json({
        success: false,
        error: 'Invalid plan type'
      });
    }

    console.log(`Creating order for ${username}: ${plan.name} - ₹${plan.amount}`);

    // Generate unique order ID
    const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const receiptId = `receipt_${Date.now()}`;

    // In demo mode, create mock order
    if (USE_DEMO_MODE) {
      console.log('Using DEMO MODE for payment');
      
      // Save payment record to MongoDB
      const Payment = require('./models/Payment');
      const payment = new Payment({
        orderId: orderId,
        receiptId: receiptId,
        amount: plan.amount * 100,
        planType: plan_type,
        planDuration: plan.duration,
        username: username,
        email: email,
        status: 'pending'
      });

      const savedPayment = await payment.save();

      // Generate QR code
      let qrCodeBase64 = null;
      if (payment_method === 'qr_code') {
        const upiString = `upi://pay?pa=demo@upi&pn=InterviewSystem&am=${plan.amount}&cu=INR&tn=Subscription_${plan_type}`;
        qrCodeBase64 = await QRCode.toDataURL(upiString);
        // Remove data URL prefix to get just base64
        qrCodeBase64 = qrCodeBase64.replace(/^data:image\/png;base64,/, '');
      }

      return res.json({
        success: true,
        order_id: orderId,
        payment_id: savedPayment._id,
        amount: plan.amount * 100,
        plan_type: plan_type,
        plan_amount: plan.amount,
        plan_duration: plan.duration,
        qr_code: qrCodeBase64,
        demo_mode: true
      });
    }

    // Real Razorpay integration would go here
    // For now, we'll use demo mode
    return res.status(500).json({
      success: false,
      error: 'Razorpay integration not configured. Using demo mode.'
    });

  } catch (error) {
    console.error('Payment order error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

// Check payment status
async function checkPaymentStatus(req, res) {
  try {
    const { paymentId } = req.params;
    const Payment = require('./models/Payment');
    
    const payment = await Payment.findById(paymentId).lean();

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    return res.json({ status: payment.status });

  } catch (error) {
    console.error('Payment status error:', error);
    return res.status(500).json({ error: error.message });
  }
}

// Manually mark payment as success (for demo/testing)
async function markPaymentSuccess(req, res) {
  try {
    const { paymentId } = req.params;
    const Payment = require('./models/Payment');
    const User = require('./models/User');
    
    // Get the payment details
    const payment = await Payment.findByIdAndUpdate(paymentId, { 
      status: 'success',
      updatedAt: new Date()
    }, { new: true });

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    // Update or create user's subscription
    const plan = PLANS[payment.planType];
    if (plan) {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + plan.duration);

      // Check if user exists
      let user = await User.findOne({ username: payment.username });
      
      if (user) {
        // Update existing user
        user = await User.findOneAndUpdate(
          { username: payment.username },
          {
            subscription: 'active',
            expiryDate: expiryDate,
            planType: payment.planType,
            subscriptionDate: new Date(),
            amount: payment.amount / 100,
            paymentId: paymentId
          },
          { new: true }
        );
        console.log(`✅ Updated existing user subscription for ${payment.username}: ${plan.name}`);
      } else {
        // Create new user with active subscription
        user = new User({
          username: payment.username,
          email: payment.email,
          subscription: 'active',
          expiryDate: expiryDate,
          planType: payment.planType,
          subscriptionDate: new Date(),
          amount: payment.amount / 100,
          paymentId: paymentId,
          role: 'user',
          createdAt: new Date()
        });
        await user.save();
        console.log(`✅ Created new user with active subscription for ${payment.username}: ${plan.name}`);
      }

      console.log(`✅ Subscription status: ${user.subscription}, Plan: ${user.planType}, Amount: ${user.amount}`);
    }

    return res.json({ 
      success: true, 
      message: 'Payment marked as success and subscription activated',
      username: payment.username,
      planType: payment.planType,
      amount: payment.amount / 100
    });

  } catch (error) {
    console.error('Mark payment success error:', error);
    return res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}

// Initialize payments table (no longer needed for MongoDB)
function initializePaymentsTable() {
  console.log('✅ Payments collection ready (MongoDB)');
}

module.exports = {
  createPaymentOrder,
  checkPaymentStatus,
  markPaymentSuccess,
  initializePaymentsTable,
  PLANS
};
