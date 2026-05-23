import { useState, useEffect, useCallback } from 'react';
import {
  getUser, createUser, updateUserBalance,
  getPortfolio, upsertPortfolio,
  getTradeHistory, executeTrade,
  subscribeToPortfolio, subscribeToTrades,
} from '../services/dataconnect';

export const useTrading = (user) => {
  const [userData, setUserData] = useState(null);
  const [portfolio, setPortfolio] = useState([]);
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tradeStatus, setTradeStatus] = useState(null);

  // Load / create user record
  useEffect(() => {
    if (!user) { setLoading(false); return; }

    const init = async () => {
      try {
        let u = await getUser(user.uid);
        if (!u) u = await createUser(user.uid, user.email, user.displayName || user.email.split('@')[0]);
        setUserData(u);
      } catch (_) {
        setUserData({ id: user.uid, balance: 100000, displayName: user.email?.split('@')[0] || 'Trader' });
      } finally {
        setLoading(false);
      }
    };

    init();

    const unsubPortfolio = subscribeToPortfolio(user.uid, (p) => {
      setPortfolio(p.filter(item => item.shares > 0));
    });
    const unsubTrades = subscribeToTrades(user.uid, setTrades);

    return () => {
      unsubPortfolio();
      unsubTrades();
    };
  }, [user]);

  const placeTrade = useCallback(async (stock, type, shares) => {
    if (!user || !userData) return { success: false, message: 'Not authenticated' };

    const total = shares * stock.currentPrice;

    if (type === 'buy' && total > userData.balance) {
      return { success: false, message: 'Insufficient funds' };
    }

    if (type === 'sell') {
      const position = portfolio.find(p => p.symbol === stock.symbol);
      if (!position || position.shares < shares) {
        return { success: false, message: 'Insufficient shares' };
      }
    }

    try {
      setTradeStatus('executing');
      await executeTrade(user.uid, stock.id, stock.symbol, type, shares, stock.currentPrice);

      // Update balance
      const newBalance = type === 'buy'
        ? userData.balance - total
        : userData.balance + total;

      await updateUserBalance(user.uid, newBalance);
      setUserData(prev => ({ ...prev, balance: newBalance }));

      // Update portfolio
      const existing = portfolio.find(p => p.symbol === stock.symbol);
      if (type === 'buy') {
        const prevShares = existing?.shares || 0;
        const prevInvested = existing?.totalInvested || 0;
        const newShares = prevShares + shares;
        const newInvested = prevInvested + total;
        const newAvgCost = newInvested / newShares;
        await upsertPortfolio(user.uid, stock.id, stock.symbol, newShares, newAvgCost, newInvested);
      } else {
        const prevShares = existing?.shares || 0;
        const newShares = prevShares - shares;
        const newInvested = newShares * (existing?.averageCost || stock.currentPrice);
        await upsertPortfolio(user.uid, stock.id, stock.symbol, newShares, existing?.averageCost || stock.currentPrice, newInvested);
      }

      setTradeStatus('success');
      setTimeout(() => setTradeStatus(null), 3000);
      return { success: true, total };
    } catch (err) {
      setTradeStatus('error');
      setTimeout(() => setTradeStatus(null), 3000);
      return { success: false, message: err.message };
    }
  }, [user, userData, portfolio]);

  return { userData, portfolio, trades, loading, tradeStatus, placeTrade };
};
