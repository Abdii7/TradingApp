import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';
import { useStocks } from './hooks/useStocks';
import { useTrading } from './hooks/useTrading';
import Auth from './components/Auth';
import Navbar from './components/Navbar';
import StockList from './components/StockList';
import PriceChart from './components/PriceChart';
import TradePanel from './components/TradePanel';
import Portfolio from './components/Portfolio';
import TradeHistory from './components/TradeHistory';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  const isAuthenticated = !!user || demoMode;
  const { stocks, priceHistories, selectedStock, selectStock } = useStocks(isAuthenticated);
  const { userData, portfolio, trades, tradeStatus, placeTrade } = useTrading(user);

  if (authLoading) {
    return (
      <div className="loading-screen">
        <div className="loader" />
        <p>Loading TradeConnect...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Auth onDemoLogin={() => setDemoMode(true)} />;
  }

  const demoUser = demoMode ? { balance: 100000, displayName: 'Demo Trader' } : null;
  const effectiveUserData = userData || demoUser;

  return (
    <div className="app">
      <Navbar userData={effectiveUserData} user={user} />
      <div className="trading-layout">
        <aside className="sidebar-left">
          <StockList stocks={stocks} selectedStock={selectedStock} onSelect={selectStock} />
        </aside>

        <main className="main-content">
          <PriceChart
            stock={selectedStock}
            history={priceHistories[selectedStock?.symbol] || []}
          />
          <div className="bottom-panels">
            <Portfolio portfolio={portfolio} stocks={stocks} userData={effectiveUserData} />
            <TradeHistory trades={trades} />
          </div>
        </main>

        <aside className="sidebar-right">
          <TradePanel
            stock={selectedStock}
            userData={effectiveUserData}
            portfolio={portfolio}
            onTrade={demoMode
              ? async () => ({ success: false, message: 'Sign in to trade' })
              : placeTrade}
            tradeStatus={tradeStatus}
          />
        </aside>
      </div>
    </div>
  );
}

export default App;
