import React, { useState, useEffect } from 'react';

export default function Onboarding({ onNavigate, isSplashPassed, setSplashPassed }) {
  const [currentStep, setCurrentStep] = useState(1); // 1: Splash, 2: Walkthrough Info, 3: Sign In / Sign Up Hub

  useEffect(() => {
    if (currentStep === 1) {
      const timer = setTimeout(() => {
        setCurrentStep(2);
      }, 2500); // 2.5s Splash fade-out
      return () => clearTimeout(timer);
    }
  }, [currentStep]);

  const handleNextWalkthrough = () => {
    setCurrentStep(3); // Navigate to 3rd screen: Auth Options
  };

  return (
    <div style={styles.container} className="animate-fade-in">
      {/* SCREEN 1: Splash Screen */}
      {currentStep === 1 && (
        <div style={styles.splashContent}>
          <div style={styles.logoRing}>
            <span style={styles.logoIcon}>✨</span>
          </div>
          <h1 style={styles.splashTitle}>VibeCraft</h1>
          <p style={styles.splashSubtitle}>RENTALS & PLANNING</p>
          <div style={styles.loaderLine}>
            <div style={styles.loaderProgress}></div>
          </div>
        </div>
      )}

      {/* SCREEN 2: App Walkthrough Info */}
      {currentStep === 2 && (
        <div style={styles.onboardContent}>
          <div style={styles.imagePlaceholder}>
            <img 
              src="https://images.unsplash.com/photo-1519225495810-7517c2975678?auto=format&fit=crop&w=600&q=80" 
              alt="Luxury decor" 
              style={styles.onboardImg}
            />
            <div style={styles.imageOverlay}></div>
          </div>
          <div style={styles.textContainer}>
            <h2 style={styles.onboardTitle}>Celebrate in Style</h2>
            <p style={styles.onboardText}>
              Access over 20 professional decoration rental items and 30 custom event categories. 
              Find the perfect setups in Indian Rupees (₹) with delivery and setup taken care of.
            </p>
            <div style={styles.indicators}>
              <span style={{...styles.dot, ...styles.activeDot}}></span>
              <span style={styles.dot}></span>
            </div>
            <button className="btn btn-primary" style={styles.actionBtn} onClick={handleNextWalkthrough}>
              Continue ➔
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 3: Sign In and Sign Up Gateway */}
      {currentStep === 3 && (
        <div style={styles.onboardContent}>
          <div style={styles.imagePlaceholder}>
            <img 
              src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=600&q=80" 
              alt="Party stage" 
              style={styles.onboardImg}
            />
            <div style={styles.imageOverlay}></div>
          </div>
          <div style={styles.textContainer}>
            <h2 style={styles.onboardTitle}>Ready to Design?</h2>
            <p style={styles.onboardText}>
              Sign up today to access AI event recommendation scanners, instant planner chatbots, and wishlist folders.
            </p>
            <div style={styles.indicators}>
              <span style={styles.dot}></span>
              <span style={{...styles.dot, ...styles.activeDot}}></span>
            </div>
            
            <div style={styles.authButtons}>
              <button 
                className="btn btn-primary" 
                style={styles.buttonWidth}
                onClick={() => onNavigate('auth', { initialMode: 'signup' })}
              >
                Create Account (Sign Up)
              </button>
              <button 
                className="btn btn-secondary" 
                style={styles.buttonWidth}
                onClick={() => onNavigate('auth', { initialMode: 'signin' })}
              >
                Sign In
              </button>
            </div>
            <p style={styles.notice}>* Users must complete Sign Up before signing in</p>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'radial-gradient(circle at center, #1b1632 0%, #0a0715 100%)',
    padding: '20px',
  },
  splashContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
  },
  logoRing: {
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    border: '2px solid var(--primary-gold)',
    boxShadow: '0 0 20px rgba(223, 177, 91, 0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '24px',
    background: 'rgba(223, 177, 91, 0.05)',
  },
  logoIcon: {
    fontSize: '2.5rem',
  },
  splashTitle: {
    fontSize: '3rem',
    color: 'var(--text-main)',
    fontWeight: '700',
    letterSpacing: '3px',
    marginBottom: '4px',
  },
  splashSubtitle: {
    fontSize: '0.85rem',
    color: 'var(--primary-gold)',
    letterSpacing: '4px',
    marginBottom: '32px',
  },
  loaderLine: {
    width: '160px',
    height: '3px',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '2px',
    overflow: 'hidden',
  },
  loaderProgress: {
    width: '60%',
    height: '100%',
    background: 'var(--primary-gold)',
    borderRadius: '2px',
    animation: 'pulsing 1.5s infinite ease-in-out',
  },
  onboardContent: {
    maxWidth: '420px',
    width: '100%',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    backgroundColor: 'var(--bg-surface)',
    border: '1px solid var(--border-color)',
    boxShadow: 'var(--shadow-lg)',
    display: 'flex',
    flexDirection: 'column',
  },
  imagePlaceholder: {
    height: '240px',
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  onboardImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'linear-gradient(to bottom, transparent 30%, var(--bg-surface) 100%)',
  },
  textContainer: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
  },
  onboardTitle: {
    fontSize: '1.6rem',
    color: 'var(--text-main)',
    marginBottom: '12px',
  },
  onboardText: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    lineHeight: '1.6',
    marginBottom: '24px',
  },
  indicators: {
    display: 'flex',
    gap: '8px',
    marginBottom: '24px',
  },
  dot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  activeDot: {
    backgroundColor: 'var(--primary-gold)',
    width: '20px',
    borderRadius: '4px',
    transition: 'all 0.3s ease',
  },
  actionBtn: {
    width: '100%',
    padding: '12px',
  },
  authButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    width: '100%',
    marginBottom: '16px',
  },
  buttonWidth: {
    width: '100%',
    padding: '12px',
  },
  notice: {
    fontSize: '0.75rem',
    color: 'var(--accent-blush)',
    marginTop: '8px',
  }
};
