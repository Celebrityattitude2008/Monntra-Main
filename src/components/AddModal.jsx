import { useState } from 'react';
import './AddModal.css';

const CATEGORIES = [
  { key: 'Food',      emoji: '🍔' },
  { key: 'Transport', emoji: '🚌' },
  { key: 'Data',      emoji: '📶' },
  { key: 'School',    emoji: '📚' },
  { key: 'Misc',      emoji: '📦' },
];

export default function AddModal({ onClose, onSave }) {
  const [amount, setAmount]     = useState('');
  const [desc, setDesc]         = useState('');
  const [category, setCategory] = useState('Food');
  const [saving, setSaving]     = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;
    if (!desc.trim()) return;
    setSaving(true);
    await onSave({ title: desc.trim(), amount: Number(amount), category });
    setSaving(false);
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-backdrop" onClick={onClose} />
      <div className="modal-card glass">
        <div className="modal-hd">
          <div>
            <p className="modal-sub">Quick add</p>
            <h2 className="modal-title">Add expense</h2>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <label>
            <span className="field-label">Amount (₦)</span>
            <input
              type="number" inputMode="numeric" placeholder="0"
              value={amount} onChange={e => setAmount(e.target.value)}
              autoFocus required
            />
          </label>
          <div>
            <span className="field-label">Category</span>
            <div className="cat-chips">
              {CATEGORIES.map(c => (
                <button
                  key={c.key} type="button"
                  className={`chip${category === c.key ? ' active' : ''}`}
                  onClick={() => setCategory(c.key)}
                >
                  {c.emoji} {c.key}
                </button>
              ))}
            </div>
          </div>
          <label>
            <span className="field-label">Description</span>
            <input
              type="text" placeholder="What did you spend on?"
              value={desc} onChange={e => setDesc(e.target.value)}
              required
            />
          </label>
          <button type="submit" className="primary-btn" disabled={saving}>
            {saving ? '⏳ Saving…' : 'Save expense ✓'}
          </button>
        </form>
      </div>
    </div>
  );
}
