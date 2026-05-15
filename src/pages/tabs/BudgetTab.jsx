import './BudgetTab.css';

const CATEGORIES = [
  { key: 'Food',      emoji: '🍔' },
  { key: 'Transport', emoji: '🚌' },
  { key: 'Data',      emoji: '📶' },
  { key: 'School',    emoji: '📚' },
  { key: 'Misc',      emoji: '📦' },
];

export default function BudgetTab({ transactions, budget }) {
  const limit = budget > 0 ? Math.round(budget / CATEGORIES.length) : 10000;

  return (
    <div className="budget-tab">
      <div className="glass section-card" style={{ animation: 'fadeUp 0.35s ease both' }}>
        <div className="section-hd">
          <h2>Spending targets</h2>
          <span>🎯</span>
        </div>
        {transactions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎯</div>
            Add transactions to see your budget breakdown
          </div>
        ) : (
          <div className="budget-list">
            {CATEGORIES.map(({ key, emoji }) => {
              const spent = transactions.filter(tx => tx.category === key).reduce((s,tx)=>s+tx.amount,0);
              const pct   = limit > 0 ? Math.min(Math.round((spent / limit) * 100), 100) : 0;
              const cls   = pct >= 80 ? 'bad' : pct >= 55 ? 'medium' : 'good';
              const left  = Math.max(limit - spent, 0);
              return (
                <div key={key} className="budget-row">
                  <div className="budget-meta">
                    <span className="bm-emoji">{emoji}</span>
                    <div className="bm-text">
                      <p>{key}</p>
                      <span>₦{left.toLocaleString()} left</span>
                    </div>
                    <span className="bm-pct">{pct}%</span>
                  </div>
                  <div className="progress-bar">
                    <span className={`progress-fill ${cls}`} style={{ width: `${pct}%` }} />
                  </div>
                  <div className="budget-footer">₦{spent.toLocaleString()} spent of ₦{limit.toLocaleString()}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
