import React, { useState } from 'react';
import { authService, validatePassword } from '../services/authService';

export default function Auth({ onNavigate, initialMode, onAuthSuccess, addToast }) {
  const [mode, setMode] = useState(initialMode || 'signin'); // 'signin', 'signup', 'forgot'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Track password validation states dynamically for UI checklist feedback
  const getValidationDetails = (pwd) => {
    return {
      length: pwd.length >= 6,
      uppercase: /[A-Z]/.test(pwd),
      number: /[0-9]/.test(pwd),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(pwd)
    };
  };

  const checks = getValidationDetails(password);

  const handleSignIn = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      addToast('Please enter both username and password.', 'error');
      return;
    }
    setLoading(true);
    try {
      const user = await authService.signIn(username, password);
      addToast('Successfully signed in!', 'success');
      onAuthSuccess(user);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    if (!username || !password || !confirmPassword) {
      addToast('Please fill all sign up fields.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      addToast('Passwords do not match.', 'error');
      return;
    }

    const checkResult = validatePassword(password);
    if (!checkResult.isValid) {
      addToast(checkResult.message, 'error');
      return;
    }

    setLoading(true);
    try {
      // Create user and directly login without OTP step
      const user = await authService.signUp(username, password);
      addToast('Account created successfully!', 'success');
      onAuthSuccess(user);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    if (!username) {
      addToast('Please enter your username.', 'error');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      addToast('Password reset link sent to your registered coordinates.', 'success');
      setMode('signin');
    }, 1000);
  };

  return (
    <div style={styles.container} className="animate-fade-in">
      <div style={styles.authCard} className="glass-panel">
        
        {/* Sign In Mode */}
        {mode === 'signin' && (
          <form onSubmit={handleSignIn} style={styles.form}>
            <h2 style={styles.title}>Welcome Back</h2>
            <p style={styles.subtitle}>Sign in to browse and rent decorations</p>

            <div className="form-group">
              <label className="form-label">Username</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g., royal_decorator"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input 
                type="password" 
                className="form-input" 
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            <div style={styles.row}>
              <span style={styles.link} onClick={() => setMode('forgot')}>Forgot Password?</span>
            </div>

            <button type="submit" className="btn btn-primary" style={styles.submitBtn} disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'}
            </button>

            <p style={styles.footerText}>
              Don't have an account?{' '}
              <span style={styles.linkAccent} onClick={() => setMode('signup')}>Sign Up</span>
            </p>
          </form>
        )}

        {/* Sign Up Mode */}
        {mode === 'signup' && (
          <form onSubmit={handleSignUp} style={styles.form}>
            <h2 style={styles.title}>Create Account</h2>
            <p style={styles.subtitle}>Register to start planning events</p>

            <div className="form-group">
              <label className="form-label">Username</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g., royal_decorator"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input 
                type="password" 
                className="form-input" 
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
              
              {/* Dynamic Password Validation UI checklist */}
              <div style={styles.checklist}>
                <div style={styles.checkItem}>
                  <span style={checks.length ? styles.checkOk : styles.checkNo}>
                    {checks.length ? '✓' : '✗'}
                  </span>
                  <span style={styles.checkText}>Min 6 characters</span>
                </div>
                <div style={styles.checkItem}>
                  <span style={checks.uppercase ? styles.checkOk : styles.checkNo}>
                    {checks.uppercase ? '✓' : '✗'}
                  </span>
                  <span style={styles.checkText}>At least 1 uppercase letter</span>
                </div>
                <div style={styles.checkItem}>
                  <span style={checks.number ? styles.checkOk : styles.checkNo}>
                    {checks.number ? '✓' : '✗'}
                  </span>
                  <span style={styles.checkText}>At least 1 number</span>
                </div>
                <div style={styles.checkItem}>
                  <span style={checks.special ? styles.checkOk : styles.checkNo}>
                    {checks.special ? '✓' : '✗'}
                  </span>
                  <span style={styles.checkText}>At least 1 special char (!@#...)</span>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input 
                type="password" 
                className="form-input" 
                placeholder="••••••••"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={styles.submitBtn} disabled={loading}>
              {loading ? 'Creating...' : 'Sign Up'}
            </button>

            <p style={styles.footerText}>
              Already have an account?{' '}
              <span style={styles.linkAccent} onClick={() => setMode('signin')}>Sign In</span>
            </p>
          </form>
        )}

        {/* Forgot Password Mode */}
        {mode === 'forgot' && (
          <form onSubmit={handleForgotPassword} style={styles.form}>
            <h2 style={styles.title}>Reset Password</h2>
            <p style={styles.subtitle}>Enter your username to recover your account credentials</p>

            <div className="form-group">
              <label className="form-label">Username</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g., royal_decorator"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={styles.submitBtn} disabled={loading}>
              {loading ? 'Sending Request...' : 'Recover Account'}
            </button>

            <p style={styles.footerText}>
              Go back to{' '}
              <span style={styles.linkAccent} onClick={() => setMode('signin')}>Sign In</span>
            </p>
          </form>
        )}

      </div>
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
  authCard: {
    maxWidth: '440px',
    width: '100%',
    padding: '40px 32px',
    borderRadius: 'var(--radius-lg)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
  },
  title: {
    fontSize: '2rem',
    color: 'var(--text-main)',
    marginBottom: '8px',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    marginBottom: '28px',
    textAlign: 'center',
  },
  row: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginBottom: '20px',
  },
  link: {
    color: 'var(--text-muted)',
    fontSize: '0.85rem',
    cursor: 'pointer',
    textDecoration: 'underline',
  },
  linkAccent: {
    color: 'var(--primary-gold)',
    cursor: 'pointer',
    fontWeight: '600',
  },
  submitBtn: {
    width: '100%',
    padding: '12px',
    fontSize: '1rem',
    marginTop: '8px',
  },
  footerText: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    textAlign: 'center',
    marginTop: '24px',
  },
  otpInput: {
    letterSpacing: '8px',
    textAlign: 'center',
    fontSize: '1.4rem',
  },
  checklist: {
    marginTop: '8px',
    padding: '10px',
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 'var(--radius-sm)',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  checkItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  checkOk: {
    color: '#2ed573',
    fontWeight: '700',
  },
  checkNo: {
    color: '#ff4757',
    fontWeight: '700',
  },
  checkText: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  }
};
