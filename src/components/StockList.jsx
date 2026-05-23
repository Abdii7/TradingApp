import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency, calcChange } from '../services/stockData';

export default function StockList({ stocks, selectedStock, onSelect }) {
  return (
    <div className="stock-list">
      <div className="panel-header">
        <h3>Markets</h3>
        <span className="live-badge">LIVE</span>
      </div>
      <div className="stock-items">
        {stocks.map(stock => {
          const { change, pct } = calcChange(stock.currentPrice, stock.previousClose);
          const isPositive = change >= 0;
          const isSelected = selectedStock?.symbol === stock.symbol;
          return (
            <button
              key={stock.symbol}
              className={`stock-item ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelect(stock)}
            >
              <div className="stock-info">
                <span className="stock-symbol">{stock.symbol}</span>
                <span className="stock-name">{stock.name}</span>
              </div>
              <div className="stock-price-info">
                <span className="stock-price">{formatCurrency(stock.currentPrice)}</span>
                <span className={`stock-change ${isPositive ? 'positive' : 'negative'}`}>
                  {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {isPositive ? '+' : ''}{pct}%
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
