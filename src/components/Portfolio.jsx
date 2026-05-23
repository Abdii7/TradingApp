import { Briefcase } from 'lucide-react';
import { formatCurrency } from '../services/stockData';

export default function Portfolio({ portfolio, stocks, userData }) {
  const enriched = portfolio.map(pos => {
    const stock = stocks.find(s => s.symbol === pos.symbol);
    const marketValue = pos.shares * (stock?.currentPrice || pos.averageCost);
    const pnl = marketValue - pos.totalInvested;
    const pnlPct = pos.totalInvested > 0 ? (pnl / pos.totalInvested) * 100 : 0;
    return { ...pos, marketValue, pnl, pnlPct, currentPrice: stock?.currentPrice };
  });

  const totalValue = enriched.reduce((sum, p) => sum + p.marketValue, 0);
  const totalPnl = enriched.reduce((sum, p) => sum + p.pnl, 0);
  const cashBalance = userData?.balance || 0;
  const netWorth = cashBalance + totalValue;

  return (
    <div className="portfolio-panel">
      <div className="panel-header">
        <h3><Briefcase size={16} /> Portfolio</h3>
      </div>

      <div className="portfolio-summary">
        <div className="summary-item">
          <span className="summary-label">Net Worth</span>
          <span className="summary-value large">{formatCurrency(netWorth)}</span>
        </div>
        <div className="summary-row">
          <div className="summary-item">
            <span className="summary-label">Cash</span>
            <span className="summary-value">{formatCurrency(cashBalance)}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Investments</span>
            <span className="summary-value">{formatCurrency(totalValue)}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Total P&L</span>
            <span className={`summary-value ${totalPnl >= 0 ? 'positive' : 'negative'}`}>
              {totalPnl >= 0 ? '+' : ''}{formatCurrency(totalPnl)}
            </span>
          </div>
        </div>
      </div>

      {enriched.length === 0 ? (
        <div className="empty-state">
          <Briefcase size={32} opacity={0.3} />
          <p>No positions yet. Start trading!</p>
        </div>
      ) : (
        <div className="holdings-list">
          {enriched.map(pos => (
            <div key={pos.symbol} className="holding-item">
              <div className="holding-left">
                <span className="holding-symbol">{pos.symbol}</span>
                <span className="holding-shares">{pos.shares.toFixed(4)} shares</span>
              </div>
              <div className="holding-right">
                <span className="holding-value">{formatCurrency(pos.marketValue)}</span>
                <span className={`holding-pnl ${pos.pnl >= 0 ? 'positive' : 'negative'}`}>
                  {pos.pnl >= 0 ? '+' : ''}{pos.pnlPct.toFixed(2)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
