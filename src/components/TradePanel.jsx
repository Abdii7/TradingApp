import { useState } from 'react';
import { ShoppingCart, TrendingDown, AlertCircle, CheckCircle } from 'lucide-react';
import { formatCurrency } from '../services/stockData';

export default function TradePanel({ stock, userData, portfolio, onTrade, tradeStatus }) {
  const [type, setType] = useState('buy');
  const [shares, setShares] = useState('');
  const [error, setError] = useState('');

  if (!stock || !userData) return null;

  const sharesNum = parseFloat(shares) || 0;
  const total = sharesNum * stock.currentPrice;
  const position = portfolio.find(p => p.symbol === stock.symbol);
  const ownedShares = position?.shares || 0;

  const handleTrade = async () => {
    setError('');
    if (!sharesNum || sharesNum <= 0) { setError('Enter a valid share count'); return; }
    if (type === 'buy' && total > userData.balance) { setError('Insufficient funds'); return; }
    if (type === 'sell' && sharesNum > ownedShares) { setError('Insufficient shares'); return; }

    const result = await onTrade(stock, type, sharesNum);
    if (result.success) {
      setShares('');
    } else {
      setError(result.message);
    }
  };

  const setMaxShares = () => {
    if (type === 'buy') {
      setShares(Math.floor(userData.balance / stock.currentPrice).toString());
    } else {
      setShares(ownedShares.toFixed(4));
    }
  };

  return (
    <div className="trade-panel">
      <div className="panel-header">
        <h3>Trade {stock.symbol}</h3>
      </div>

      <div className="trade-type-selector">
        <button
          className={`trade-type-btn ${type === 'buy' ? 'active buy' : ''}`}
          onClick={() => setType('buy')}
        >
          <ShoppingCart size={14} /> Buy
        </button>
        <button
          className={`trade-type-btn ${type === 'sell' ? 'active sell' : ''}`}
          onClick={() => setType('sell')}
          disabled={ownedShares === 0}
        >
          <TrendingDown size={14} /> Sell
        </button>
      </div>

      <div className="trade-info-row">
        <span>Market Price</span>
        <span className="trade-price">{formatCurrency(stock.currentPrice)}</span>
      </div>

      <div className="balance-row">
        <span>{type === 'buy' ? 'Available Cash' : 'Shares Owned'}</span>
        <span>
          {type === 'buy' ? formatCurrency(userData.balance) : `${ownedShares.toFixed(4)} shares`}
        </span>
      </div>

      <div className="shares-input-group">
        <label>Shares</label>
        <div className="shares-input-wrap">
          <input
            type="number"
            min="0.0001"
            step="0.0001"
            value={shares}
            onChange={e => setShares(e.target.value)}
            placeholder="0.0000"
          />
          <button className="max-btn" onClick={setMaxShares}>MAX</button>
        </div>
      </div>

      {sharesNum > 0 && (
        <div className="total-row">
          <span>Estimated Total</span>
          <span className="total-value">{formatCurrency(total)}</span>
        </div>
      )}

      {error && (
        <div className="trade-error">
          <AlertCircle size={14} /> {error}
        </div>
      )}

      {tradeStatus === 'success' && (
        <div className="trade-success">
          <CheckCircle size={14} /> Trade executed successfully!
        </div>
      )}

      <button
        className={`trade-submit-btn ${type}`}
        onClick={handleTrade}
        disabled={tradeStatus === 'executing' || !sharesNum}
      >
        {tradeStatus === 'executing' ? 'Executing...' : `${type === 'buy' ? 'Buy' : 'Sell'} ${stock.symbol}`}
      </button>

      {position && ownedShares > 0 && (
        <div className="position-summary">
          <div className="position-header">Current Position</div>
          <div className="position-row">
            <span>Shares</span><span>{ownedShares.toFixed(4)}</span>
          </div>
          <div className="position-row">
            <span>Avg Cost</span><span>{formatCurrency(position.averageCost)}</span>
          </div>
          <div className="position-row">
            <span>Market Value</span>
            <span>{formatCurrency(ownedShares * stock.currentPrice)}</span>
          </div>
          <div className="position-row">
            <span>P&L</span>
            <span className={(ownedShares * stock.currentPrice - position.totalInvested) >= 0 ? 'positive' : 'negative'}>
              {formatCurrency(ownedShares * stock.currentPrice - position.totalInvested)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
