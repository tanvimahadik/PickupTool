const express = require('express');
const router = express.Router();
const axios = require('axios');

// Payment backend URL
const PAYMENT_BACKEND_URL = process.env.PAYMENT_BACKEND_URL || 'http://localhost:5001';

// Proxy create order request to payment backend
router.post('/create_order', async (req, res) => {
  try {
    console.log('📤 Proxying create_order request to payment backend');
    
    const response = await axios.post(`${PAYMENT_BACKEND_URL}/create_order`, req.body, {
      headers: {
        'Content-Type': 'application/json',
        'Cookie': req.headers.cookie || ''
      },
      withCredentials: true
    });

    res.json(response.data);
  } catch (error) {
    console.error('❌ Payment proxy error:', error.message);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to create payment order',
      details: error.message 
    });
  }
});

// Proxy payment status check
router.get('/payment_status/:paymentId', async (req, res) => {
  try {
    const { paymentId } = req.params;
    console.log(`📤 Checking payment status for: ${paymentId}`);
    
    const response = await axios.get(`${PAYMENT_BACKEND_URL}/payment_status/${paymentId}`, {
      headers: {
        'Cookie': req.headers.cookie || ''
      },
      withCredentials: true
    });

    res.json(response.data);
  } catch (error) {
    console.error('❌ Payment status check error:', error.message);
    res.status(500).json({ 
      error: 'Failed to check payment status',
      details: error.message 
    });
  }
});

// Webhook to sync subscription status from payment backend
router.post('/sync-subscription', async (req, res) => {
  try {
    const { username, email, subscription_status, plan_type, subscription_expiry } = req.body;
    
    console.log(`🔄 Syncing subscription for user: ${username}`);
    
    // Update user in main database
    const db = req.app.locals.db;
    
    db.run(
      `UPDATE users 
       SET subscription_status = ?, 
           subscription_plan = ?, 
           subscription_expiry = ?
       WHERE username = ? OR email = ?`,
      [subscription_status, plan_type, subscription_expiry, username, email],
      function(err) {
        if (err) {
          console.error('❌ Error syncing subscription:', err);
          return res.status(500).json({ 
            success: false, 
            error: 'Failed to sync subscription' 
          });
        }

        if (this.changes === 0) {
          console.log('⚠️ No user found to update, creating new user');
          // User doesn't exist, this shouldn't happen but handle it
          return res.status(404).json({ 
            success: false, 
            error: 'User not found' 
          });
        }

        console.log(`✅ Subscription synced for ${username}`);
        res.json({ 
          success: true, 
          message: 'Subscription synced successfully' 
        });
      }
    );
  } catch (error) {
    console.error('❌ Sync subscription error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to sync subscription',
      details: error.message 
    });
  }
});

module.exports = router;
