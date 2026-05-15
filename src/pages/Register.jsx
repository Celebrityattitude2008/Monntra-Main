import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { UNIVERSITIES } from '../lib/universities';
import './Register.css';

function friendlyError(code) {
  const m = {
    'auth/email-already-in-use': 'An account with this email already exists',
    'auth/weak-password': 'Password must be at least 6 characters',
    'auth/invalid-email': 'Enter a valid email address',
    'auth/network-request-failed': 'Network error. Check your connection',
  };
  return m[code] || 'Something went wrong. Please try again';
}

export default function Register({ showToast }) {
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [uni, setUni]           = useState('');
  const [uniQuery, setUniQuery] = useState('');
  const [password, setPassword] = useState('');
  const [budget, setBudget]     = useState('');
  const [loading, setLoading]   = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const navigate = useNavigate();
  const uniRef = useRef();

  function handleUniInput(e) {
    const q = e.target.value;
    setUniQuery(q);
    setUni('');
    if (q.trim().length < 2) { setSuggestions([]); return; }
    setSuggestions(UNIVERSITIES.filter(u => u.toLowerCase().includes(q.toLowerCase())).slice(0, 8));
  }

  function selectUni(u) {
    setUni(u);
    setUniQuery(u);
    setSuggestions([]);
  }

  useEffect(() => {
    function handleClick(e) { if (!uniRef.current?.contains(e.target)) setSuggestions([]); }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim())           { showToast('Enter your full name'); return; }
    if (!email.includes('@'))   { showToast('Enter a valid email'); return; }
    if (!uni)                   { showToast('Select your university from the list'); return; }
    if (password.length < 6)    { showToast('Password must be at least 6 characters'); return; }
    if (Number(budget) < 1000)  { showToast('Budget must be at least ₦1,000'); return; }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, 'users', cred.user.uid), {
        name: name.trim(), email, university: uni,
        budget: Number(budget), createdAt: new Date().toISOString(),
        photoURL: '', notificationsEnabled: true, theme: 'dark',
      });
      showToast('Welcome to Montra! 🎉');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      showToast(friendlyError(err.code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-shell">
      <div className="reg-topbar">
        <button className="back-btn" onClick={() => navigate('/login')}>← Back</button>
      </div>
      <div className="glass reg-shell" style={{ animation: 'fadeUp 0.45s ease both' }}>
        <span className="section-badge">New account</span>
        <h1 className="reg-title">Create your student wallet</h1>
        <p className="reg-copy">Free forever. Set up in under 30 seconds.</p>
        <form onSubmit={handleSubmit} className="reg-form">
          <label>
            <span className="field-label">Full name</span>
            <input type="text" placeholder="Amina Yusuf" value={name} onChange={e => setName(e.target.value)} autoComplete="name" required />
          </label>
          <label>
            <span className="field-label">Email address</span>
            <input type="email" placeholder="amina@university.edu.ng" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required />
          </label>
          <div className="uni-field" ref={uniRef}>
            <span className="field-label">University</span>
            <input type="text" placeholder="Search your university…" value={uniQuery} onChange={handleUniInput} autoComplete="off" />
            {suggestions.length > 0 && (
              <ul className="suggestions">
                {suggestions.map(u => (
                  <li key={u} onMouseDown={() => selectUni(u)}>{u}</li>
                ))}
              </ul>
            )}
          </div>
          <label>
            <span className="field-label">Password</span>
            <input type="password" placeholder="Min. 6 characters" value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" required />
          </label>
          <label>
            <span className="field-label">Monthly budget (₦)</span>
            <input type="number" inputMode="numeric" placeholder="e.g. 50000" value={budget} onChange={e => setBudget(e.target.value)} required />
          </label>
          <button type="submit" className="primary-btn" disabled={loading}>
            {loading ? '⏳ Creating account…' : 'Create account 🚀'}
          </button>
        </form>
      </div>
    </div>
  );
}
