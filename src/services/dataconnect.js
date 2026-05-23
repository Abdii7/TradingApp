import { db } from '../lib/firebase';
import {
  collection, doc, getDoc, getDocs, addDoc, updateDoc,
  query, where, orderBy, limit, onSnapshot, serverTimestamp, setDoc
} from 'firebase/firestore';

// Users
export const getUser = async (userId) => {
  const snap = await getDoc(doc(db, 'users', userId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const createUser = async (userId, email, displayName) => {
  const userData = {
    email,
    displayName,
    balance: 100000.0,
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'users', userId), userData, { merge: true });
  return { id: userId, ...userData, balance: 100000.0 };
};

export const updateUserBalance = async (userId, balance) => {
  await updateDoc(doc(db, 'users', userId), { balance });
};

// Stocks (Firestore as the "SQL" store via Data Connect emulation)
export const getStocks = async () => {
  const snap = await getDocs(collection(db, 'stocks'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const seedStocks = async (stocks) => {
  for (const stock of stocks) {
    await setDoc(doc(db, 'stocks', stock.id), {
      symbol: stock.symbol,
      name: stock.name,
      sector: stock.sector,
      currentPrice: stock.currentPrice,
      previousClose: stock.previousClose,
      marketCap: stock.marketCap,
      volume: stock.volume,
      updatedAt: serverTimestamp(),
    });
  }
};

export const updateStockPrice = async (stockId, newPrice) => {
  await updateDoc(doc(db, 'stocks', stockId), {
    currentPrice: newPrice,
    updatedAt: serverTimestamp(),
  });
};

// Portfolio
export const getPortfolio = async (userId) => {
  const q = query(collection(db, 'portfolios'), where('userId', '==', userId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const upsertPortfolio = async (userId, stockId, symbol, shares, averageCost, totalInvested) => {
  const q = query(
    collection(db, 'portfolios'),
    where('userId', '==', userId),
    where('stockId', '==', stockId)
  );
  const snap = await getDocs(q);

  if (snap.empty) {
    await addDoc(collection(db, 'portfolios'), {
      userId, stockId, symbol, shares, averageCost, totalInvested,
      updatedAt: serverTimestamp(),
    });
  } else {
    const docRef = snap.docs[0].ref;
    if (shares <= 0) {
      await updateDoc(docRef, { shares: 0, totalInvested: 0, updatedAt: serverTimestamp() });
    } else {
      await updateDoc(docRef, { shares, averageCost, totalInvested, updatedAt: serverTimestamp() });
    }
  }
};

// Trades
export const executeTrade = async (userId, stockId, symbol, type, shares, price) => {
  const total = shares * price;
  const tradeRef = await addDoc(collection(db, 'trades'), {
    userId, stockId, symbol, type, shares, price,
    total, status: 'completed',
    executedAt: serverTimestamp(),
  });

  await addDoc(collection(db, 'priceHistory'), {
    stockId, symbol, price,
    timestamp: serverTimestamp(),
  });

  return { id: tradeRef.id, total };
};

export const getTradeHistory = async (userId) => {
  const q = query(
    collection(db, 'trades'),
    where('userId', '==', userId),
    orderBy('executedAt', 'desc'),
    limit(50)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

// Real-time listeners
export const subscribeToStocks = (callback) => {
  return onSnapshot(collection(db, 'stocks'), (snap) => {
    const stocks = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    callback(stocks);
  });
};

export const subscribeToPortfolio = (userId, callback) => {
  const q = query(collection(db, 'portfolios'), where('userId', '==', userId));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
};

export const subscribeToTrades = (userId, callback) => {
  const q = query(
    collection(db, 'trades'),
    where('userId', '==', userId),
    orderBy('executedAt', 'desc'),
    limit(20)
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
};
