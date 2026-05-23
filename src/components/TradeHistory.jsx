import { History, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { formatCurrency } from '../services/stockData';

export default function TradeHistory({ trades }) {
  const fmt = (ts) => {
    if (!ts) return '—';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="trade-history">
      <div className="panel-header">
        <h3><History size={16} /> Recent Trades</h3>
        <span className="count-badge">{trades.length}</span>
      </div>

      {trades.length === 0 ? (
        <div className="empty-state">
          <History size={32} opacity={0.3} />
          <p>No trades yet</p>
        </div>
      ) : (
        <div className="trades-list">
          {trades.map(trade => (
            <div key={trade.id} className={`trade-item ${trade.type}`}>
              <div className="trade-left">
                <div className="trade-icon">
                  {trade.type === 'buy'
                    ? <ArrowUpRight size={14} />
                    : <ArrowDownRight size={14} />}
                </div>
                <div>
                  <span className="trade-symbol">{trade.symbol}</span>
                  <span className="trade-meta">{trade.shares} shares @ {formatCurrency(trade.price)}</span>
                </div>
              </div>
              <div className="trade-right">
                <span className={`trade-total ${trade.type}`}>
                  {trade.type === 'buy' ? '-' : '+'}{formatCurrency(trade.total)}
                </span>
                <span className="trade-time">{fmt(trade.executedAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
