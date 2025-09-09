import React from 'react';
import { useAuth } from '../hooks/useAuth';

const Header: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <header>
      <div className="nav">
        <div className="brand">
          <div className="logo">KS</div>
          <div>Knowledge <b>Sharing</b></div>
        </div>
        
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <span style={{ fontSize: '12.5px', color: 'var(--muted)', display: 'none' }} className="sm-block">
              Welcome, {user.nama}!
            </span>
            <button onClick={logout} className="btn btn-ghost">
              Logout
            </button>
          </div>
        )}
      </div>
      <style>{`
        @media (min-width: 640px) {
            .sm-block {
                display: block;
            }
        }
      `}</style>
    </header>
  );
};

export default Header;
