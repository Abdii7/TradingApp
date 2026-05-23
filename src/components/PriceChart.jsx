import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { formatCurrency, calcChange, formatMarketCap, formatNumber } from '../services/stockData';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="chart-tooltip">
        <p className="tooltip-price">{formatCurrency(payload[0].value)}</p>
        <p className="tooltip-time">{payload[0].payload.time}</p>
      </div>
    );
  }
  return null;
};

export default function PriceChart({ stock, history }) {
  if (!stock || !history?.length) return null;

  const { change, pct } = calcChange(stock.currentPrice, stock.previousClose);
  const isPositive = change >= 0;
  const strokeColor = isPositive ? '#10b981' : '#ef4444';
  const minPrice = Math.min(...history.map(h => h.price)) * 0.999;
  const maxPrice = Math.max(...history.map(h => h.price)) * 1.001;

  return (
    <div className="price-chart">
      <div className="chart-header">
        <div className="chart-title">
          <h2>{stock.symbol}</h2>
          <span className="sector-badge">{stock.sector}</span>
        </div>
        <div className="chart-price-info">
          <span className="chart-current-price">{formatCurrency(stock.currentPrice)}</span>
          <span className={`chart-change ${isPositive ? 'positive' : 'negative'}`}>
            {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {isPositive ? '+' : ''}{formatCurrency(change)} ({isPositive ? '+' : ''}{pct}%)
          </span>
        </div>
      </div>

      <div className="chart-name">{stock.name}</div>

      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={history} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
            <defs>
              <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={strokeColor} stopOpacity={0.2} />
                <stop offset="95%" stopColor={strokeColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="time"
              tick={{ fontSize: 10, fill: '#6b7280' }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              domain={[minPrice, maxPrice]}
              tick={{ fontSize: 10, fill: '#6b7280' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={v => `$${v.toFixed(0)}`}
              width={55}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={stock.previousClose}
              stroke="#6b7280"
              strokeDasharray="3 3"
              strokeOpacity={0.5}
            />
            <Line
              type="monotone"
              dataKey="price"
              stroke={strokeColor}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: strokeColor }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-stats">
        <div className="stat">
          <span className="stat-label">Prev Close</span>
          <span className="stat-value">{formatCurrency(stock.previousClose)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Market Cap</span>
          <span className="stat-value">{formatMarketCap(stock.marketCap)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Volume</span>
          <span className="stat-value">{formatNumber(stock.volume)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">
            <Activity size={12} style={{ display: 'inline', marginRight: 2 }} />
            Live
          </span>
          <span className="stat-value positive">Active</span>
        </div>
      </div>
    </div>
  );
}
