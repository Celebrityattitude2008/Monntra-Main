import { useState } from 'react';
import { getBudgetAdvice } from '../../lib/gemini';
import { useAuth } from '../../context/AuthContext';
import AiAdvisor from '../../components/AiAdvisor';
import './HomeTab.css';

const CATEGORY_EMOJI = { Food: '🍔', Transport: '🚌', Data: '📶', School: '📚', Misc: '📦' };

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeTab({ transactions, budget, spent, onAddClick, showToast }) {
  const { profile } = useAuth();
  const balance = Math.max(budget - spent, 0);
  const firstName = profile?.name?.split(' ')[0] || 'Student';
  const [tips, setTips]         = useState(null);
  const [tipsLoading, setTipsLoading] = useState(false);
  const [showAI, setShowAI]     = useState(false);

  const cats = transactions.reduce((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
    return acc;
  }, {});

  async function loadTips() {
    if (tipsLoading) return;
    setTipsLoading(true);
    try {
      const result = await getBudgetAdvice({ name: profile?.name || 'Student', budget, spent, transactions });
      setTips(result);
    } catch (e) {
      showToast('Could not load tips right now');
    } finally {
      setTipsLoading(false);
    }
  }

  return (
    <div className="home-tab">
      <header className="dash-header">
        <div>
          <p className="greeting-time">{getGreeting()}</p>
          <h1 className="greeting-name">{firstName} 👋</h1>
        </div>
        <button className="add-btn" onClick={onAddClick} aria-label="Add">＋</button>
      </header>

      <div className="balance-card glass">
        <div className="balance-top">
          <span className="balance-label">Total Balance</span>
          <span className="balance-badge">This Month</span>
        </div>
        <p className="balance-amount">₦{balance.toLocaleString()}</p>
        <div className="balance-split">
          <div className="balance-stat">
            <span className="bstat-label">💸 Spent</span>
            <span className="bstat-val danger">₦{spent.toLocaleString()}</span>
          </div>
          <div className="balance-divider" />
          <div className="balance-stat">
            <span className="bstat-label">✅ Remaining</span>
            <span className="bstat-val safe">₦{balance.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Gemini AI section */}
      <div className="glass ai-card">
        <div className="ai-header">
          <div className="ai-icon">✨</div>
          <div>
            <h3>Montra AI</h3>
            <p>Powered by Gemini</p>
          </div>
          <div className="ai-actions">
            <button className="chip" onClick={() => setShowAI(s => !s)}>
              {showAI ? 'Close chat' : '💬 Ask AI'}
            </button>
            <button className="chip" onClick={loadTips} disabled={tipsLoading}>
              {tipsLoading ? '⏳' : '💡 Tips'}
            </button>
          </div>
        </div>
        {tipsLoading && <div className="ai-loading"><div className="ai-spinner" /> Generating personalised tips…</div>}
        {tips && !tipsLoading && (
          <div className="tips-list">
            {tips.map((t, i) => (
              <div key={i} className="tip-row">
                <span className="tip-emoji">{t.emoji}</span>
                <p className="tip-text">{t.tip}</p>
              </div>
            ))}
          </div>
        )}
        {showAI && <AiAdvisor budget={budget} spent={spent} transactions={transactions} onClose={() => setShowAI(false)} />}
      </div>

      <div className="glass section-card">
        <div className="section-hd">
          <h2>Spending breakdown</h2>
          <span>📊</span>
        </div>
        {Object.keys(cats).length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📭</div>No transactions yet — add your first expense!</div>
        ) : (
          <div className="breakdown-list">
            {Object.entries(cats).sort((a,b)=>b[1]-a[1]).map(([cat, amt]) => (
              <div key={cat} className="breakdown-item">
                <div className="cat-info">
                  <span className="cat-emoji">{CATEGORY_EMOJI[cat] || '📦'}</span>
                  <span>{cat}</span>
                </div>
                <span className="cat-amt">₦{amt.toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {transactions.length > 0 && (
        <div className="glass section-card">
          <div className="section-hd"><h2>Recent</h2><span>🕐</span></div>
          <div className="tx-list">
            {transactions.slice(0, 5).map(tx => (
              <div key={tx.id} className="tx-row">
                <div className="tx-meta">
                  <div className="tx-icon">{CATEGORY_EMOJI[tx.category] || '📦'}</div>
                  <div className="tx-text">
                    <h3>{tx.title}</h3>
                    <span>{tx.category} · {tx.date}</span>
                  </div>
                </div>
                <span className="tx-amount">-₦{tx.amount?.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
