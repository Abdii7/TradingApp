export const STOCKS = [
  { id: '1', symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology', currentPrice: 189.45, previousClose: 187.20, marketCap: 2980000000000, volume: 58234100 },
  { id: '2', symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology', currentPrice: 141.80, previousClose: 140.10, marketCap: 1760000000000, volume: 22145600 },
  { id: '3', symbol: 'MSFT', name: 'Microsoft Corp.', sector: 'Technology', currentPrice: 378.92, previousClose: 375.40, marketCap: 2810000000000, volume: 19876500 },
  { id: '4', symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'Consumer Cyclical', currentPrice: 178.25, previousClose: 175.80, marketCap: 1840000000000, volume: 35621400 },
  { id: '5', symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Automotive', currentPrice: 248.50, previousClose: 242.30, marketCap: 789000000000, volume: 89234100 },
  { id: '6', symbol: 'NVDA', name: 'NVIDIA Corp.', sector: 'Technology', currentPrice: 875.40, previousClose: 861.20, marketCap: 2150000000000, volume: 41234500 },
  { id: '7', symbol: 'META', name: 'Meta Platforms', sector: 'Technology', currentPrice: 498.30, previousClose: 492.10, marketCap: 1270000000000, volume: 15678900 },
  { id: '8', symbol: 'JPM', name: 'JPMorgan Chase', sector: 'Financial', currentPrice: 198.75, previousClose: 196.40, marketCap: 572000000000, volume: 8934500 },
  { id: '9', symbol: 'BRK.B', name: 'Berkshire Hathaway', sector: 'Financial', currentPrice: 368.20, previousClose: 365.80, marketCap: 799000000000, volume: 3456700 },
  { id: '10', symbol: 'JNJ', name: 'Johnson & Johnson', sector: 'Healthcare', currentPrice: 152.30, previousClose: 153.10, marketCap: 365000000000, volume: 6789100 },
];

export const generatePriceHistory = (basePrice, points = 30) => {
  const history = [];
  let price = basePrice * 0.92;
  const now = Date.now();

  for (let i = points; i >= 0; i--) {
    const change = (Math.random() - 0.48) * basePrice * 0.012;
    price = Math.max(price + change, basePrice * 0.7);
    history.push({
      time: new Date(now - i * 60000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      price: parseFloat(price.toFixed(2)),
      timestamp: now - i * 60000,
    });
  }
  return history;
};

export const simulatePriceUpdate = (currentPrice) => {
  const volatility = 0.008;
  const drift = (Math.random() - 0.495) * volatility;
  const newPrice = currentPrice * (1 + drift);
  return parseFloat(newPrice.toFixed(2));
};

export const formatCurrency = (value) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

export const formatMarketCap = (value) => {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  return `$${(value / 1e6).toFixed(2)}M`;
};

export const formatNumber = (value) =>
  new Intl.NumberFormat('en-US').format(value);

export const calcChange = (current, previous) => {
  const change = current - previous;
  const pct = ((change / previous) * 100).toFixed(2);
  return { change: parseFloat(change.toFixed(2)), pct: parseFloat(pct) };
};
