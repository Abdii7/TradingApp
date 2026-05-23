import { TrendingUp, LogOut, Wifi } from 'lucide-react';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { formatCurrency } from '../services/stockData';

export default function Navbar({ userData, user }) {
  const handleLogout = async () => {
    try { await signOut(auth); } catch (_) {}
  };

  return (
    <nav className="navbar">
      <div className="nav-logo">
        <TrendingUp size={22} />
        <span>TradeConnect</span>
        <span className="nav-subtitle">Firebase Data Connect</span>
      </div>

      <div className="nav-center">
        <div className="connection-status">
          <Wifi size={14} />
          <span>Live Market Data</span>
          <span className="pulse-dot" />
        </div>
      </div>

      <div className="nav-right">
        {userData && (
          <div className="nav-balance">
            <span className="balance-label">Cash</span>
            <span className="balance-value">{formatCurrency(userData.balance)}</span>
          </div>
        )}
        {user && (
          <div className="nav-user">
            <span className="user-email">{user.email || 'Demo User'}</span>
            <button onClick={handleLogout} className="logout-btn" title="Sign out">
              <LogOut size={16} />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
