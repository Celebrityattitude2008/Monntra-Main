import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Notifications.css';

export default function Notifications({ showToast }) {
  const navigate = useNavigate();
  const { profile, updateProfile } = useAuth();
  const [permission, setPermission] = useState('default');
  const [budgetAlerts, setBudgetAlerts]   = useState(true);
  const [weeklyDigest, setWeeklyDigest]   = useState(true);
  const [savingTips, setSavingTips]       = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setPermission(Notification?.permission || 'not-supported');
    if (profile) {
      setBudgetAlerts(profile.notif_budget   !== false);
      setWeeklyDigest(profile.notif_weekly  !== false);
      setSavingTips(profile.notif_tips      !== false);
    }
  }, [profile]);

  async function requestPermission() {
    if (!('Notification' in window)) { showToast('Notifications not supported on this browser'); return; }
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === 'granted') {
      showToast('Push notifications enabled ✅');
      new Notification('Montra Finance', {
        body: 'You\'ll now get budget alerts and tips! 🎉',
        icon: '/logo.jpg',
      });
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        reg.showNotification('Montra Finance', {
          body: 'Notifications are now active!',
          icon: '/logo.jpg',
          badge: '/logo.jpg',
        });
      }
    } else {
      showToast('Notification permission denied. Enable in browser settings.');
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      await updateProfile({
        notif_budget: budgetAlerts,
        notif_weekly: weeklyDigest,
        notif_tips:   savingTips,
      });
      showToast('Notification preferences saved ✅');
    } catch (err) {
      showToast('Failed to save preferences');
    } finally {
      setSaving(false);
    }
  }

  function sendTestNotification() {
    if (permission !== 'granted') { showToast('Enable notifications first'); return; }
    new Notification('Montra Finance', {
      body: '💰 Budget alert: You\'ve used 80% of your Food budget this month!',
      icon: '/logo.jpg',
    });
    showToast('Test notification sent!');
  }

  const statusColor = permission === 'granted' ? '#34d399' : permission === 'denied' ? '#f87171' : '#fbbf24';
  const statusText  = permission === 'granted' ? 'Enabled' : permission === 'denied' ? 'Blocked' : 'Not enabled';

  return (
    <div className="page-shell">
      <div className="settings-topbar">
        <button className="back-btn" onClick={() => navigate('/dashboard/profile')}>← Back</button>
        <h2 className="settings-title">Notifications</h2>
      </div>

      <div className="notif-body" style={{ animation: 'fadeUp 0.35s ease both' }}>
        <div className="glass settings-section">
          <h3 className="section-title">🔔 Permission</h3>
          <div className="permission-row">
            <div className="permission-info">
              <div className="permission-status">
                <span className="status-dot" style={{ background: statusColor }} />
                <span className="status-text" style={{ color: statusColor }}>{statusText}</span>
              </div>
              <p className="settings-hint">
                {permission === 'granted'
                  ? 'You\'ll receive budget alerts and spending tips.'
                  : permission === 'denied'
                  ? 'Notifications are blocked. Go to browser settings to allow them.'
                  : 'Allow notifications to get budget alerts and tips.'
                }
              </p>
            </div>
            {permission !== 'granted' && permission !== 'denied' && (
              <button className="primary-btn enable-btn" onClick={requestPermission}>Enable</button>
            )}
          </div>
          {permission === 'granted' && (
            <button className="secondary-btn full" onClick={sendTestNotification} style={{ marginTop: 12 }}>
              Send test notification
            </button>
          )}
        </div>

        <div className="glass settings-section">
          <h3 className="section-title">⚙️ Preferences</h3>
          <div className="notif-options">
            {[
              { label: 'Budget alerts', desc: 'Notify when you reach 80% of a category budget', value: budgetAlerts, onChange: setBudgetAlerts },
              { label: 'Weekly digest', desc: 'Sunday summary of your weekly spending', value: weeklyDigest, onChange: setWeeklyDigest },
              { label: 'Saving tips', desc: 'AI-powered tips to help you spend smarter', value: savingTips, onChange: setSavingTips },
            ].map(opt => (
              <div key={opt.label} className="notif-option">
                <div className="notif-option-text">
                  <p className="theme-label">{opt.label}</p>
                  <p className="settings-hint">{opt.desc}</p>
                </div>
                <button type="button" className={`toggle${opt.value ? ' on' : ''}`} onClick={() => opt.onChange(v => !v)}>
                  <span className="toggle-knob" />
                </button>
              </div>
            ))}
          </div>
          <button className="primary-btn" style={{ marginTop: 16 }} onClick={handleSave} disabled={saving}>
            {saving ? '⏳ Saving…' : 'Save preferences'}
          </button>
        </div>

        <div className="glass settings-section">
          <h3 className="section-title">📱 About push notifications</h3>
          <div className="privacy-items">
            {[
              { icon: '⚡', label: 'Instant alerts', desc: 'Get notified the moment you approach a budget limit.' },
              { icon: '📊', label: 'Weekly insights', desc: 'A summary of your spending every Sunday morning.' },
              { icon: '🔇', label: 'Your control', desc: 'Turn off any notification type at any time.' },
            ].map(item => (
              <div key={item.label} className="privacy-item">
                <span className="privacy-icon">{item.icon}</span>
                <div>
                  <p className="privacy-label">{item.label}</p>
                  <p className="privacy-desc">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
