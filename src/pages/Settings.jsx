import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UNIVERSITIES } from '../lib/universities';
import './Settings.css';

export default function Settings({ showToast }) {
  const { user, profile, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [name, setName]     = useState('');
  const [uni, setUni]       = useState('');
  const [uniQ, setUniQ]     = useState('');
  const [budget, setBudget] = useState('');
  const [theme, setTheme]   = useState('dark');
  const [sugs, setSugs]     = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name || '');
      setUni(profile.university || '');
      setUniQ(profile.university || '');
      setBudget(String(profile.budget || ''));
      setTheme(profile.theme || 'dark');
      if (profile.theme === 'light') document.documentElement.classList.add('light');
      else document.documentElement.classList.remove('light');
    }
  }, [profile]);

  function handleUniInput(e) {
    const q = e.target.value;
    setUniQ(q); setUni('');
    setSugs(q.length < 2 ? [] : UNIVERSITIES.filter(u => u.toLowerCase().includes(q.toLowerCase())).slice(0, 6));
  }

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.classList.toggle('light', next === 'light');
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!name.trim())          { showToast('Enter your name'); return; }
    if (Number(budget) < 1000) { showToast('Budget must be at least ₦1,000'); return; }
    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), university: uni || uniQ, budget: Number(budget), theme });
      showToast('Settings saved ✅');
      navigate('/dashboard/profile');
    } catch (err) {
      showToast('Failed to save settings');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-shell">
      <div className="settings-topbar">
        <button className="back-btn" onClick={() => navigate('/dashboard/profile')}>← Back</button>
        <h2 className="settings-title">Settings</h2>
      </div>

      <form onSubmit={handleSave} className="settings-form" style={{ animation: 'fadeUp 0.35s ease both' }}>
        <div className="glass settings-section">
          <h3 className="section-title">Profile</h3>
          <div className="settings-fields">
            <label>
              <span className="field-label">Full name</span>
              <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required />
            </label>
            <label>
              <span className="field-label">Email address</span>
              <input type="email" value={profile?.email || user?.email || ''} disabled className="disabled-input" />
            </label>
            <div style={{ position: 'relative' }}>
              <span className="field-label">University</span>
              <input type="text" value={uniQ} onChange={handleUniInput} placeholder="Search university…" autoComplete="off" />
              {sugs.length > 0 && (
                <ul className="suggestions">
                  {sugs.map(u => <li key={u} onMouseDown={() => { setUni(u); setUniQ(u); setSugs([]); }}>{u}</li>)}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="glass settings-section">
          <h3 className="section-title">Budget</h3>
          <label>
            <span className="field-label">Monthly budget (₦)</span>
            <input type="number" inputMode="numeric" value={budget} onChange={e => setBudget(e.target.value)} placeholder="e.g. 50000" required />
          </label>
          <p className="settings-hint">Your budget is split equally across all spending categories.</p>
        </div>

        <div className="glass settings-section">
          <h3 className="section-title">Appearance</h3>
          <div className="theme-row">
            <div>
              <p className="theme-label">{theme === 'dark' ? '🌙 Dark mode' : '☀️ Light mode'}</p>
              <p className="settings-hint">Toggle your preferred theme</p>
            </div>
            <button type="button" className={`toggle${theme === 'light' ? ' on' : ''}`} onClick={toggleTheme}>
              <span className="toggle-knob" />
            </button>
          </div>
        </div>

        <button type="submit" className="primary-btn" disabled={saving}>
          {saving ? '⏳ Saving…' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}
