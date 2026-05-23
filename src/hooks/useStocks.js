import { useState, useEffect, useCallback, useRef } from 'react';
import { STOCKS, simulatePriceUpdate, generatePriceHistory } from '../services/stockData';
import { subscribeToStocks, seedStocks, updateStockPrice } from '../services/dataconnect';

export const useStocks = (isAuthenticated) => {
  const [stocks, setStocks] = useState(STOCKS);
  const [priceHistories, setPriceHistories] = useState({});
  const [selectedStock, setSelectedStock] = useState(STOCKS[0]);
  const [loading, setLoading] = useState(true);
  const seededRef = useRef(false);
  const unsubRef = useRef(null);

  // Initialize price histories locally
  useEffect(() => {
    const histories = {};
    STOCKS.forEach(s => {
      histories[s.symbol] = generatePriceHistory(s.currentPrice);
    });
    setPriceHistories(histories);
  }, []);

  // Seed + subscribe to Firestore
  useEffect(() => {
    if (!isAuthenticated) return;

    const init = async () => {
      if (!seededRef.current) {
        seededRef.current = true;
        try {
          await seedStocks(STOCKS);
        } catch (_) {
          // Already seeded or offline — use local data
        }
      }
      unsubRef.current = subscribeToStocks((firestoreStocks) => {
        if (firestoreStocks.length > 0) {
          setStocks(prev => prev.map(s => {
            const fs = firestoreStocks.find(f => f.symbol === s.symbol);
            return fs ? { ...s, currentPrice: fs.currentPrice } : s;
          }));
        }
        setLoading(false);
      });
    };

    init().catch(() => setLoading(false));

    return () => {
      if (unsubRef.current) unsubRef.current();
    };
  }, [isAuthenticated]);

  // Simulate real-time price ticks every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setStocks(prev => prev.map(s => {
        const newPrice = simulatePriceUpdate(s.currentPrice);
        // Persist to Firestore in background
        if (isAuthenticated) {
          updateStockPrice(s.id, newPrice).catch(() => {});
        }
        return { ...s, currentPrice: newPrice };
      }));

      setPriceHistories(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(sym => {
          const stock = stocks.find(s => s.symbol === sym);
          if (!stock) return;
          const last = updated[sym];
          const newPoint = {
            time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            price: stock.currentPrice,
            timestamp: Date.now(),
          };
          updated[sym] = [...last.slice(-49), newPoint];
        });
        return updated;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [stocks, isAuthenticated]);

  const selectStock = useCallback((stock) => setSelectedStock(stock), []);

  return {
    stocks,
    priceHistories,
    selectedStock,
    selectStock,
    loading,
  };
};
