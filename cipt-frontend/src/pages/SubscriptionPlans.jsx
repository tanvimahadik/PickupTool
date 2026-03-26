import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { QRCodeSVG as QRCode } from 'qrcode.react';

export default function SubscriptionPlans() {
  const navigate = useNavigate();
  const location = useLocation();
  const { username, email, password } = location.state || {};
  
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [selectedAmount, setSelectedAmount] = useState(0);
  const [selectedDuration, setSelectedDuration] = useState(0);
  const [billingYearly, setBillingYearly] = useState(false);
  const [qrCode, setQrCode] = useState(null);
  const [orderId, setOrderId] = useState(null);
  const [paymentId, setPaymentId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [planQRCodes, setPlanQRCodes] = useState({});
  const [userCategory, setUserCategory] = useState('individuals');

  useEffect(() => {
    if (!username || !email) {
      navigate('/login');
    }
    generateAllQRCodes();
  }, [username, email, navigate]);

  const generateAllQRCodes = () => {
    const plans = {
      individual_monthly: { amount: 70, duration: 30 },
      individual_yearly: { amount: 500, duration: 365 },
      coach_yearly: { amount: 600, duration: 365 },
      organization_yearly: { amount: 300, duration: 365 },
      coach_pack: { amount: 2000, duration: 365 },
      institute_pack: { amount: 250000, duration: 365 }
    };

    const qrCodes = {};
    Object.entries(plans).forEach(([planType, { amount }]) => {
      qrCodes[planType] = `upi://pay?pa=your-upi@bank&pn=ATNSP&am=${amount}&tn=Plan:${planType}`;
    });
    setPlanQRCodes(qrCodes);
  };

  const selectPlan = (planType, amount, duration) => {
    setSelectedPlan(planType);
    setSelectedAmount(amount);
    setSelectedDuration(duration);
    setTimeout(() => {
      document.getElementById('payment-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const generateQRCode = async () => {
    if (!selectedPlan) {
      alert('Please select a plan first!');
      return;
    }
    setLoading(true);
    try {
      const orderRes = await fetch('http://localhost:5000/api/payment/create_order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          payment_method: 'qr_code',
          plan_type: selectedPlan,
          amount: selectedAmount,
          duration: selectedDuration,
          username: username,
          email: email
        })
      });
      
      if (!orderRes.ok) throw new Error(`HTTP error! status: ${orderRes.status}`);
      const orderData = await orderRes.json();

      if (orderData.success) {
        setOrderId(orderData.order_id);
        setPaymentId(orderData.payment_id);
        if (orderData.qr_code) {
          setQrCode(orderData.qr_code);
          alert('QR Code generated successfully!');
          pollPaymentStatus(orderData.payment_id);
        }
      } else {
        alert('Failed to create payment order: ' + (orderData.error || 'Unknown error'));
      }
    } catch (error) {
      alert('Payment failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const pollPaymentStatus = async (paymentId) => {
    const maxAttempts = 60;
    let attempts = 0;
    const interval = setInterval(async () => {
      attempts++;
      try {
        const res = await fetch(`http://localhost:5000/api/payment/payment_status/${paymentId}`, {
          credentials: 'include'
        });
        const data = await res.json();
        if (data.status === 'success') {
          clearInterval(interval);
          await completeRegistration();
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
        }
      } catch (error) {
        if (attempts >= maxAttempts) clearInterval(interval);
      }
    }, 5000);
  };

  const completeRegistration = async () => {
    try {
      const res = await fetch('http://localhost:5000/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          password,
          email,
          subscription_status: 'active',
          plan_type: selectedPlan,
          amount: selectedAmount.toString()
        })
      });
      const data = await res.json();
      
      if (data.success) {
        alert('Payment done! Registration successful. Please login.');
        navigate('/login');
      } else {
        if (data.error === 'User already exists') {
          // User already exists, just redirect to login
          navigate('/login');
        } else {
          alert('Registration error: ' + data.error);
        }
      }
    } catch (error) {
      console.error('Registration error:', error);
    }
  };

  const getPlanName = (planType) => {
    const names = {
      'individual_monthly': 'Individual Monthly',
      'individual_yearly': 'Individual Yearly',
      'coach_yearly': 'Coach',
      'organization_yearly': 'Organization',
      'coach_pack': 'Coach Pack (50 Users)',
      'institute_pack': 'Institute Pack (1000 Users)'
    };
    return names[planType] || planType;
  };

  if (!username || !email) return null;

  return (
    <div style={{ background: '#f0e6ff', height: '100vh', width: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '30px 20px', width: '100%', boxSizing: 'border-box' }}>
        <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
          <h1 style={{ textAlign: 'center', fontSize: '40px', fontWeight: '700', color: '#333', marginBottom: '25px' }}>Plans and pricing</h1>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', marginBottom: '35px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '10px', background: 'white', padding: '8px', borderRadius: '50px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              <button onClick={() => setUserCategory('individuals')} style={{ padding: '10px 24px', background: userCategory === 'individuals' ? '#667eea' : 'transparent', color: userCategory === 'individuals' ? 'white' : '#666', border: 'none', borderRadius: '50px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', transition: '0.3s' }}>👤 Individuals and coaches</button>
              <button onClick={() => setUserCategory('organizations')} style={{ padding: '10px 24px', background: userCategory === 'organizations' ? '#667eea' : 'transparent', color: userCategory === 'organizations' ? 'white' : '#666', border: 'none', borderRadius: '50px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', transition: '0.3s' }}>🏢 Organizations</button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', background: 'white', padding: '10px 20px', borderRadius: '50px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              <span style={{ fontSize: '14px', fontWeight: '600', color: !billingYearly ? '#667eea' : '#999' }}>Monthly</span>
              <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px' }}>
                <input type="checkbox" checked={billingYearly} onChange={(e) => setBillingYearly(e.target.checked)} style={{ opacity: 0, width: 0, height: 0 }} />
                <span style={{ position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: billingYearly ? '#667eea' : '#ccc', borderRadius: '26px', transition: '0.3s' }}>
                  <span style={{ position: 'absolute', height: '20px', width: '20px', left: billingYearly ? '28px' : '3px', bottom: '3px', backgroundColor: 'white', borderRadius: '50%', transition: '0.3s' }}></span>
                </span>
              </label>
              <span style={{ fontSize: '14px', fontWeight: '600', color: billingYearly ? '#667eea' : '#999' }}>Yearly</span>
              {billingYearly && <span style={{ background: '#667eea', color: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>Save 30%</span>}
            </div>
          </div>

          {userCategory === 'individuals' && (
            <>
              <h2 style={{ fontSize: '26px', fontWeight: '700', color: '#333', marginBottom: '25px' }}>Individual & Coach Plans</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '40px' }}>
                <div onClick={() => selectPlan(billingYearly ? 'individual_yearly' : 'individual_monthly', billingYearly ? 500 : 70, billingYearly ? 365 : 30)} style={{ background: 'white', borderRadius: '12px', padding: '20px', cursor: 'pointer', border: selectedPlan === (billingYearly ? 'individual_yearly' : 'individual_monthly') ? '3px solid #667eea' : '2px solid #e0e0e0', transition: 'all 0.3s', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}><span style={{ fontSize: '22px' }}>👤</span><span style={{ fontSize: '14px', color: '#666', fontWeight: '600' }}>Individual</span></div>
                  <h3 style={{ fontSize: '28px', fontWeight: '700', color: '#333', margin: '0 0 8px 0' }}>Individual</h3>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#667eea', margin: '10px 0' }}>₹{billingYearly ? 500 : 70}<span style={{ fontSize: '14px', color: '#999' }}>/month</span></div>
                  {billingYearly && <div style={{ fontSize: '13px', color: '#999', marginBottom: '12px' }}>₹500/year per user</div>}
                  <button style={{ width: '100%', padding: '12px', background: '#667eea', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>Take Subscription</button>
                  <div style={{ fontSize: '13px', color: '#666', lineHeight: '1.6' }}>
                    <div style={{ marginBottom: '6px' }}>✓ Unlimited interview attempts</div>
                    <div style={{ marginBottom: '6px' }}>✓ AI-powered feedback</div>
                    <div style={{ marginBottom: '6px' }}>✓ Technical & soft skills access</div>
                    <div>• Log in using 1 PC and 1 mobile</div>
                  </div>
                </div>

                <div onClick={() => selectPlan('coach_yearly', 600, 365)} style={{ background: 'white', borderRadius: '12px', padding: '20px', cursor: 'pointer', border: selectedPlan === 'coach_yearly' ? '3px solid #667eea' : '2px solid #e0e0e0', transition: 'all 0.3s', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)', background: '#667eea', color: 'white', padding: '4px 14px', borderRadius: '20px', fontSize: '11px', fontWeight: '600' }}>Most Popular</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}><span style={{ fontSize: '22px' }}>👨‍🏫</span><span style={{ fontSize: '14px', color: '#666', fontWeight: '600' }}>Coach</span></div>
                  <h3 style={{ fontSize: '28px', fontWeight: '700', color: '#333', margin: '0 0 8px 0' }}>Coach</h3>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#667eea', margin: '10px 0' }}>₹600<span style={{ fontSize: '14px', color: '#999' }}>/year per user</span></div>
                  <button style={{ width: '100%', padding: '12px', background: '#667eea', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>Take Subscription</button>
                  <div style={{ fontSize: '13px', color: '#666', lineHeight: '1.6' }}>
                    <div style={{ marginBottom: '6px' }}>✓ Manage multiple learners</div>
                    <div style={{ marginBottom: '6px' }}>✓ Centralized performance insights</div>
                    <div style={{ marginBottom: '6px' }}>✓ Interview practice for all domains</div>
                    <div>✓ Log in using 1 PC and 1 mobile device</div>
                  </div>
                  <div style={{ marginTop: '10px', fontSize: '12px', color: '#667eea', cursor: 'pointer', fontWeight: '600' }}>Compare all features →</div>
                </div>

                <div onClick={() => selectPlan('coach_pack', 2000, 365)} style={{ background: 'white', borderRadius: '12px', padding: '20px', cursor: 'pointer', border: selectedPlan === 'coach_pack' ? '3px solid #667eea' : '2px solid #e0e0e0', transition: 'all 0.3s', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}><span style={{ fontSize: '22px' }}>📦</span><span style={{ fontSize: '14px', color: '#666', fontWeight: '600' }}>Combo / Special Packs</span></div>
                  <h3 style={{ fontSize: '28px', fontWeight: '700', color: '#333', margin: '0 0 8px 0' }}>Coach Pack</h3>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#667eea', margin: '10px 0' }}>₹2000<span style={{ fontSize: '14px', color: '#999' }}>-</span></div>
                  <div style={{ fontSize: '13px', color: '#999', marginBottom: '12px' }}>50 Users</div>
                  <button style={{ width: '100%', padding: '12px', background: '#667eea', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>Take Subscription</button>
                  <div style={{ fontSize: '13px', color: '#666', lineHeight: '1.6' }}>
                    <div style={{ marginBottom: '6px' }}>✓ Coach Pack: 50 Users - ₹2000/-</div>
                    <div style={{ marginBottom: '6px' }}>✓ Institute Pack: 1000 Users - ₹2,25 Lakhs/-</div>
                    <div>• One user can login with 1 PC and 1 Mobile</div>
                  </div>
                </div>
              </div>
            </>
          )}

          {userCategory === 'organizations' && (
            <>
              <h2 style={{ fontSize: '26px', fontWeight: '700', color: '#333', marginBottom: '25px' }}>Organization Plans</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', marginBottom: '40px' }}>
                <div onClick={() => selectPlan('organization_yearly', 300, 365)} style={{ background: 'white', borderRadius: '12px', padding: '20px', cursor: 'pointer', border: selectedPlan === 'organization_yearly' ? '3px solid #667eea' : '2px solid #e0e0e0', transition: 'all 0.3s', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}><span style={{ fontSize: '22px' }}>🏢</span><span style={{ fontSize: '14px', color: '#666', fontWeight: '600' }}>Organization</span></div>
                  <h3 style={{ fontSize: '28px', fontWeight: '700', color: '#333', margin: '0 0 8px 0' }}>Organization</h3>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#667eea', margin: '10px 0' }}>₹300<span style={{ fontSize: '14px', color: '#999' }}>/yearly per user</span></div>
                  <div style={{ fontSize: '13px', color: '#999', marginBottom: '12px' }}>₹1000 - Full Degree Course (3-4 Years) / per user</div>
                  <button style={{ width: '100%', padding: '12px', background: '#667eea', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>Take Subscription</button>
                  <div style={{ fontSize: '13px', color: '#666', lineHeight: '1.6' }}>
                    <div style={{ marginBottom: '6px' }}>✓ Bulk student access</div>
                    <div style={{ marginBottom: '6px' }}>✓ Long-term interview preparation</div>
                    <div style={{ marginBottom: '6px' }}>✓ Admin dashboard & reporting</div>
                    <div>✓ Log in using 1 PC and 1 mobile device</div>
                  </div>
                </div>

                <div onClick={() => selectPlan('institute_pack', 250000, 365)} style={{ background: 'white', borderRadius: '12px', padding: '20px', cursor: 'pointer', border: selectedPlan === 'institute_pack' ? '3px solid #667eea' : '2px solid #e0e0e0', transition: 'all 0.3s', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)', background: '#667eea', color: 'white', padding: '4px 14px', borderRadius: '20px', fontSize: '11px', fontWeight: '600' }}>👑 Most Popular</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}><span style={{ fontSize: '22px' }}>🏛️</span><span style={{ fontSize: '14px', color: '#666', fontWeight: '600' }}>Organization</span></div>
                  <h3 style={{ fontSize: '28px', fontWeight: '700', color: '#333', margin: '0 0 8px 0' }}>Let's talk</h3>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#667eea', margin: '10px 0' }}>₹2.5L<span style={{ fontSize: '14px', color: '#999' }}>/yearly per user</span></div>
                  <button style={{ width: '100%', padding: '12px', background: '#667eea', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>Take Subscription</button>
                  <div style={{ fontSize: '13px', color: '#666', lineHeight: '1.6' }}>
                    <div style={{ marginBottom: '6px' }}>✓ Bulk student access</div>
                    <div style={{ marginBottom: '6px' }}>✓ Custom interview preparation</div>
                    <div style={{ marginBottom: '6px' }}>✓ Admin dashboard & reporting</div>
                    <div>✓ Log in using 1 PC and 1 mobile device</div>
                  </div>
                </div>
              </div>
            </>
          )}

          <div style={{ background: 'white', borderRadius: '12px', padding: '20px', marginBottom: '25px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}><span style={{ fontSize: '24px' }}>🎯</span><h3 style={{ fontSize: '22px', fontWeight: '700', color: '#333', margin: 0 }}>Customized Interview Kits</h3></div>
            <div style={{ fontSize: '13px', color: '#666', lineHeight: '1.8' }}>
              <div style={{ marginBottom: '6px', fontWeight: '600' }}>✓ Domain-wise knowledge testing</div>
              <div style={{ marginBottom: '6px' }}>✓ Only Soft Skills Interviews</div>
              <div>✓ Only Technical Interviews</div>
            </div>
          </div>

          <div id="payment-section" style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            {!qrCode ? (
              <>
                {selectedPlan && (
                  <>
                    <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#333', marginBottom: '12px' }}>Selected Plan: <span style={{ color: '#667eea' }}>{getPlanName(selectedPlan)}</span></h3>
                    <div style={{ fontSize: '28px', fontWeight: '700', color: '#667eea', marginBottom: '18px' }}>₹{selectedAmount}</div>
                    <button onClick={generateQRCode} disabled={loading} style={{ width: '100%', padding: '14px', background: loading ? '#ccc' : '#667eea', color: 'white', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '15px', fontWeight: '600' }}>
                      {loading ? 'Generating QR Code...' : `Generate QR Code - Pay ₹${selectedAmount}`}
                    </button>
                  </>
                )}
                {!selectedPlan && <div style={{ textAlign: 'center', padding: '20px', color: '#666', fontSize: '14px' }}>Please select a plan above to continue</div>}
              </>
            ) : (
              <div style={{ textAlign: 'center' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#333', marginBottom: '12px' }}>Scan QR Code to Pay</h3>
                <div style={{ fontSize: '28px', fontWeight: '700', color: '#667eea', margin: '12px 0' }}>₹{selectedAmount}</div>
                <p style={{ fontSize: '13px', color: '#666', margin: '8px 0' }}>Plan: {getPlanName(selectedPlan)}</p>
                <div style={{ margin: '20px 0', display: 'flex', justifyContent: 'center' }}>
                  <img src={`data:image/png;base64,${qrCode}`} alt="Payment QR Code" style={{ maxWidth: '220px', borderRadius: '10px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                </div>
                <button onClick={async () => { try { const res = await fetch(`http://localhost:5000/api/payment/mark_success/${paymentId}`, { method: 'POST', credentials: 'include' }); const data = await res.json(); if (data.success) { alert('Payment successful! Your subscription is now active. Please login.'); navigate('/login'); } else { alert('Payment failed: ' + data.error); } } catch (error) { console.error('Demo payment error:', error); alert('Error: ' + error.message); } }} style={{ padding: '10px 25px', background: '#28a745', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}>🎭 Demo: Mark as Paid</button>
              </div>
            )}
          </div>

          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <button onClick={() => { if (qrCode) { setQrCode(null); setOrderId(null); setPaymentId(null); } else { navigate('/login'); } }} style={{ padding: '10px 25px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}>
              {qrCode ? '← Back to Plans' : '← Back to Login'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
