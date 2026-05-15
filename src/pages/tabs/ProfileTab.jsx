import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import './ProfileTab.css';

export default function ProfileTab({ showToast }) {
  const { user, profile, updateProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const fileRef  = useRef();
  const [uploading, setUploading] = useState(false);

  const name     = profile?.name  || user?.email?.split('@')[0] || 'Student';
  const email    = profile?.email || user?.email || '';
  const uni      = profile?.university || 'University';
  const photoURL = profile?.photoURL || '';

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { showToast('Image must be under 5MB'); return; }
    setUploading(true);
    try {
      const storageRef = ref(storage, `avatars/${user.uid}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      await updateProfile({ photoURL: url });
      showToast('Profile picture updated ✅');
    } catch (err) {
      console.error(err);
      showToast('Upload failed. Check Firebase Storage rules.');
    } finally {
      setUploading(false);
    }
  }

  async function handleLogout() {
    await signOut();
    navigate('/login', { replace: true });
    showToast('Logged out successfully');
  }

  return (
    <div className="profile-tab" style={{ animation: 'fadeUp 0.35s ease both' }}>
      <div className="glass profile-card">
        <div className="profile-hero">
          <div className="avatar-ring" onClick={() => fileRef.current?.click()}>
            {photoURL
              ? <img src={photoURL} alt="Avatar" className="avatar-img" />
              : <div className="avatar-letter">{name[0]?.toUpperCase()}</div>
            }
            <div className="avatar-overlay">
              {uploading ? '⏳' : '📷'}
            </div>
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden-input" onChange={handlePhotoChange} />
          <h3 className="profile-name">{name}</h3>
          <span className="profile-email">{email}</span>
          <span className="uni-chip">🎓 {uni}</span>
          <button className="change-photo-btn" onClick={() => fileRef.current?.click()} disabled={uploading}>
            {uploading ? 'Uploading…' : 'Change photo'}
          </button>
        </div>

        <div className="profile-menu">
          <button className="menu-row glass" onClick={() => navigate('/notifications')}>
            <span className="menu-icon">🔔</span>
            <span className="menu-label">Notifications</span>
            <span className="menu-arrow">›</span>
          </button>
          <button className="menu-row glass" onClick={() => navigate('/settings')}>
            <span className="menu-icon">⚙️</span>
            <span className="menu-label">Settings</span>
            <span className="menu-arrow">›</span>
          </button>
          <button className="menu-row glass" onClick={() => navigate('/privacy')}>
            <span className="menu-icon">🔒</span>
            <span className="menu-label">Privacy &amp; Security</span>
            <span className="menu-arrow">›</span>
          </button>
          <button className="menu-row glass destructive" onClick={handleLogout}>
            <span className="menu-icon">🚪</span>
            <span className="menu-label">Log out</span>
            <span className="menu-arrow">›</span>
          </button>
        </div>
        <p className="profile-footer">Montra v2.0 · Made for Nigerian students 🇳🇬</p>
      </div>
    </div>
  );
}
