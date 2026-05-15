import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential, deleteUser } from 'firebase/auth';
import { doc, deleteDoc, collection, getDocs } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import './Privacy.css';

export default function Privacy({ showToast }) {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [currentPw, setCurrentPw]   = useState('');
  const [newPw, setNewPw]           = useState('');
  const [confirmPw, setConfirmPw]   = useState('');
  const [changingPw, setChangingPw] = useState(false);
  const [deleting, setDeleting]     = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deletePw, setDeletePw]     = useState('');

  async function handleChangePassword(e) {
    e.preventDefault();
    if (newPw.length < 6)      { showToast('New password must be at least 6 characters'); return; }
    if (newPw !== confirmPw)   { showToast('Passwords do not match'); return; }
    if (!currentPw)            { showToast('Enter your current password'); return; }
    setChangingPw(true);
    try {
      const cred = EmailAuthProvider.credential(user.email, currentPw);
      await reauthenticateWithCredential(user, cred);
      await updatePassword(user, newPw);
      showToast('Password updated successfully ✅');
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
    } catch (err) {
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        showToast('Current password is incorrect');
      } else {
        showToast('Failed to update password. Try again.');
      }
    } finally {
      setChangingPw(false);
    }
  }

  async function handleDeleteAccount() {
    if (!deletePw) { showToast('Enter your password to confirm'); return; }
    setDeleting(true);
    try {
      const cred = EmailAuthProvider.credential(user.email, deletePw);
      await reauthenticateWithCredential(user, cred);
      const txSnap = await getDocs(collection(db, 'users', user.uid, 'transactions'));
      for (const d of txSnap.docs) await deleteDoc(d.ref);
      await deleteDoc(doc(db, 'users', user.uid));
      await deleteUser(user);
      navigate('/onboarding', { replace: true });
    } catch (err) {
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        showToast('Incorrect password');
      } else {
        showToast('Failed to delete account. Try again.');
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="page-shell">
      <div className="settings-topbar">
        <button className="back-btn" onClick={() => navigate('/dashboard/profile')}>← Back</button>
        <h2 className="settings-title">Privacy &amp; Security</h2>
      </div>

      <div className="privacy-body" style={{ animation: 'fadeUp 0.35s ease both' }}>
        <div className="glass settings-section">
          <h3 className="section-title">🔑 Change password</h3>
          <form onSubmit={handleChangePassword} className="pw-form">
            <label>
              <span className="field-label">Current password</span>
              <input type="password" placeholder="••••••••" value={currentPw} onChange={e => setCurrentPw(e.target.value)} required />
            </label>
            <label>
              <span className="field-label">New password</span>
              <input type="password" placeholder="Min. 6 characters" value={newPw} onChange={e => setNewPw(e.target.value)} required />
            </label>
            <label>
              <span className="field-label">Confirm new password</span>
              <input type="password" placeholder="Repeat new password" value={confirmPw} onChange={e => setConfirmPw(e.target.value)} required />
            </label>
            <button type="submit" className="primary-btn" disabled={changingPw}>
              {changingPw ? '⏳ Updating…' : 'Update password'}
            </button>
          </form>
        </div>

        <div className="glass settings-section">
          <h3 className="section-title">🛡️ Privacy info</h3>
          <div className="privacy-items">
            {[
              { icon: '🔒', label: 'Data encrypted', desc: 'All your data is stored securely on Firebase.' },
              { icon: '👤', label: 'Private by default', desc: 'Only you can see your transactions and budget.' },
              { icon: '🚫', label: 'No data sharing', desc: 'We never sell or share your personal data.' },
              { icon: '🗑️', label: 'You own your data', desc: 'Delete your account anytime to remove all data.' },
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

        <div className="glass settings-section danger-zone">
          <h3 className="section-title danger-title">⚠️ Danger zone</h3>
          <p className="settings-hint">Deleting your account permanently removes all your data. This cannot be undone.</p>
          {!showDelete ? (
            <button className="danger-btn" onClick={() => setShowDelete(true)}>Delete my account</button>
          ) : (
            <div className="delete-confirm">
              <label>
                <span className="field-label">Confirm with your password</span>
                <input type="password" placeholder="••••••••" value={deletePw} onChange={e => setDeletePw(e.target.value)} />
              </label>
              <div className="delete-actions">
                <button className="secondary-btn" onClick={() => setShowDelete(false)}>Cancel</button>
                <button className="danger-btn" onClick={handleDeleteAccount} disabled={deleting}>
                  {deleting ? '⏳ Deleting…' : 'Confirm delete'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
