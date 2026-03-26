import React, { useState, useEffect, useCallback } from 'react';
import { fetchSheet, REFETCH_INTERVAL_MS, clearSheetCache } from '../api';
import './PricingPage.css';

const FALLBACK_PLANS = [
    {
      name: "Free",
      price: "₹0",
      period: "/year for one person",
      description: "Design anything and bring your ideas to life. No cost, just creativity.",
      cta: "Get started",
      features: [
        "Easy drag-and-drop editor and 1,000+ design types",
        "1.6M+ templates to get started fast",
        "4.7M+ photos, videos, graphics, and audio",
        "1 Brand Kit (3 colours only)",
        "Limited AI access for design, images, video and more*",
        "5GB of cloud storage",
      ],
      newFeatures: ["Affinity*", "Ad inspiration library"],
      popular: false,
      borderColor: "#e5e7eb"
    },
    {
      name: "Pro",
      price: "—",
      period: "",
      description: "",
      cta: "Upgrade",
      features: [
        "Premium tools to create faster (resize, translate, remove background)",
        "3.6M+ templates (including premium)",
        "141M+ premium photos, videos, graphics, and audio",
        "5 Brand Kits to manage your brand",
        "High AI access for design, images, video, and more*",
        "100GB of cloud storage",
        "Plan and schedule social content",
      ],
      newFeatures: ["Affinity with AI*"],
      popular: false,
      borderColor: "#e5e7eb"
    },
    {
      name: "Business",
      price: "₹6,500",
      period: "/year per person",
      description: "Create content faster, market smarter, and grow your business with advanced tools.",
      cta: "Start a free trial",
      features: [
        "Collaboration, integrations, and centralised assets",
        "3.6M+ templates (including premium)",
        "141M+ premium photos, videos, graphics, and audio",
        "100 Brand Kits to scale your brand",
        "Higher AI access for more creation*",
        "500GB of cloud storage",
        "Team admin tools: reports, approvals, AI controls",
        "10% discount on print orders**",
      ],
      newFeatures: ["Affinity with AI*"],
      popular: true,
      borderColor: "#2563eb"
    },
    {
      name: "Enterprise",
      price: "Let's talk",
      period: "",
      description: "Empower your organisation with end-to-end visual communication.",
      cta: "Contact Sales",
      secondaryCta: "Book a demo",
      features: [
        "Enterprise-level security and controls",
        "SSO and SCIM provisioning",
        "Custom integrations and advanced apps",
        "1000 Brand Kits with tiered approvals and multi-team management",
        "Higher AI access for more creation*",
        "1TB of cloud storage",
        "Priority support and dedicated success manager*",
        "10% discount on print orders**",
      ],
      newFeatures: ["Affinity with AI*"],
      popular: false,
      borderColor: "#e5e7eb"
    },
  ];

const PricingPage = () => {
  const [isYearly, setIsYearly] = useState(true);
  const [plans, setPlans] = useState([]);
  const [globalNewFeatures, setGlobalNewFeatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadFromSheet = useCallback(async () => {
    try {
      setError(null);
      const [plansData, featuresData] = await Promise.all([fetchSheet("PricingPlans"), fetchSheet("GlobalPricingFeatures")]);
      if (plansData?.length) {
        setPlans(plansData.map((p) => ({
          ...p,
          features: typeof p.features === "string" ? p.features.split("|").map((s) => s.trim()).filter(Boolean) : p.features || [],
          newFeatures: typeof p.newFeatures === "string" ? p.newFeatures.split("|").map((s) => s.trim()).filter(Boolean) : p.newFeatures || [],
          popular: p.popular === "true" || p.popular === true,
        })));
      } else setPlans([]);
      setGlobalNewFeatures(featuresData?.length ? featuresData.map((f) => f.featureName).filter(Boolean) : []);
    } catch (err) {
      setError(err.message || "Failed to load from Google Sheet");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFromSheet();
    const interval = setInterval(loadFromSheet, REFETCH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [loadFromSheet]);

  return (
    <div className="pricing-container">
      {error && (
        <div style={{ background: "#fee2e2", border: "1px solid #ef4444", borderRadius: "8px", padding: "12px 16px", marginBottom: "16px" }}>
          <strong>Could not load data.</strong> {error}
          <button type="button" onClick={() => { clearSheetCache(); loadFromSheet(); }} style={{ marginLeft: "12px", padding: "6px 12px", cursor: "pointer" }}>Retry</button>
        </div>
      )}
      {loading && plans.length === 0 && !error && (
        <div style={{ padding: "24px", textAlign: "center" }}>Loading from Google Sheet…</div>
      )}
      {/* Header */}
      <div className="pricing-header">
        <h1 className="pricing-title">Plans and pricing</h1>
        <div className="pricing-subtitle">
          <span>Individuals and business</span>
          <span className="education-badge">Education</span>
        </div>

        {/* Toggle */}
        <div className="toggle-container">
          <span 
            className={`toggle-label ${!isYearly ? 'active' : ''}`}
            onClick={() => setIsYearly(false)}
          >
            Monthly
          </span>
          <div className="toggle-switch" onClick={() => setIsYearly(!isYearly)}>
            <div className={`toggle-slider ${isYearly ? 'yearly' : 'monthly'}`}></div>
          </div>
          <span 
            className={`toggle-label ${isYearly ? 'active' : ''}`}
            onClick={() => setIsYearly(true)}
          >
            Yearly
            <span className="save-badge">Save from 16%</span>
          </span>
        </div>
      </div>

      {/* Pricing cards grid */}
      <div className="cards-grid">
        {plans.map((plan, idx) => (
          <div
            key={idx}
            className={`pricing-card ${plan.popular ? 'popular-card' : ''}`}
            style={{ borderColor: plan.popular ? '#2563eb' : '#e5e7eb' }}
          >
            {plan.popular && (
              <span className="popular-badge">POPULAR</span>
            )}
            
            <div className="card-header">
              <h2 className="plan-name">{plan.name}</h2>
              {plan.description && (
                <p className="plan-description">{plan.description}</p>
              )}
            </div>

            <div className="price-container">
              {(() => {
                const displayPrice = plan.name === "Business" ? (isYearly ? "₹6,500" : "₹7,800") : plan.price;
                return displayPrice !== "—" ? (
                <>
                  <span className="price">{displayPrice}</span>
                  {plan.period && <span className="period">{plan.period}</span>}
                </>
              ) : (
                <div className="price-placeholder"></div>
              );
              })()}
            </div>

            <div className="button-container">
              {plan.cta && (
                <button className={`primary-button ${plan.popular ? 'popular-btn' : ''}`}>
                  {plan.cta}
                </button>
              )}
              {plan.secondaryCta && (
                <button className="secondary-button">
                  {plan.secondaryCta}
                </button>
              )}
            </div>

            <div className="features-section">
              <h3 className="features-title">
                {plan.name === "Free"
                  ? "With Free, get:"
                  : plan.name === "Pro"
                  ? "With Pro, unlock:"
                  : plan.name === "Business"
                  ? "With Business, power growth with:"
                  : "With Enterprise, scale with:"}
              </h3>
              
              <ul className="features-list">
                {(plan.features || []).map((feature, i) => (
                  <li key={i} className="feature-item">
                    <svg
                      className="check-icon"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {plan.newFeatures && plan.newFeatures.length > 0 && (
                <div className="new-features">
                  <span className="new-features-label">New Features:</span>
                  <ul className="new-features-list">
                    {plan.newFeatures.map((nf, i) => (
                      <li key={i} className="new-feature-item">
                        <span className="star-icon">✦</span>
                        <span>{nf}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Global New Features footer */}
      <div className="global-footer">
        <h3 className="global-footer-title">New Features:</h3>
        <div className="global-features">
          {globalNewFeatures.map((nf, i) => (
            <span key={i} className="global-feature-tag">
              {nf}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PricingPage;