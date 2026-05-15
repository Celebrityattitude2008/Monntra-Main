import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import './Login.css';

const logo = '/logo.jpg';

function friendlyError(code) {
  const m = {
    'auth/user-not-found': 'No account found with that email',
    'auth/wrong-password': 'Incorrect password',
    'auth/invalid-credential': 'Incorrect email or password',
    'auth/invalid-email': 'Enter a valid email address',
    'auth/too-many-requests': 'Too many attempts. Please wait and try again',
    'auth/network-request-failed': 'Network error. Check your connection',
  };
  return m[code] || 'Something went wrong. Please try again';
}

export default function Login({ showToast }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.includes('@')) { showToast('Enter a valid email'); return; }
    if (password.length < 6)  { showToast('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      showToast(friendlyError(err.code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-screen">
      <div className="login-orb orb1" />
      <div className="login-orb orb2" />
      <div className="login-shell">
        <div className="login-brand">
          <img src={logo} alt="Montra" className="login-logo" />
          <div>
            <h1 className="login-title">Welcome back</h1>
            <p className="login-sub">Sign in to your student wallet</p>
          </div>
        </div>
        <div className="glass login-card">
          <form onSubmit={handleSubmit} className="login-form">
            <label>
              <span className="field-label">Email address</span>
              <input type="email" placeholder="you@university.edu.ng" value={email}
                onChange={e => setEmail(e.target.value)} autoComplete="email" required />
            </label>
            <label>
              <span className="field-label">Password</span>
              <input type="password" placeholder="••••••••" value={password}
                onChange={e => setPassword(e.target.value)} autoComplete="current-password" required />
            </label>
            <button type="submit" className="primary-btn" disabled={loading}>
              {loading ? '⏳ Signing in…' : 'Sign in →'}
            </button>
          </form>
          <div className="auth-divider"><span>or</span></div>
          <Link to="/register" className="secondary-btn full" style={{ textDecoration: 'none', textAlign: 'center' }}>
            Create new account
          </Link>
        </div>
        <p className="login-footer">Trusted by students across Nigeria 🇳🇬</p>
      </div>
    </div>
  );
}
