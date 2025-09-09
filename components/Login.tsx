import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Spinner from './Spinner';

const Login: React.FC = () => {
  const [email, setEmail] = useState('admin@gmail.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Failed to login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="container" style={{ paddingTop: '4rem', display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
      <div className="card" style={{ maxWidth: '450px', width: '100%', padding: '24px' }}>
        <h3 style={{ margin: 0, marginBottom: '8px', textAlign: 'center', fontSize: '1.5rem' }}>Sign In</h3>
        <p className="meta" style={{ textAlign: 'center', marginBottom: '24px' }}>
            Use credentials from your sheet, e.g., <code style={{background: 'rgba(148,163,184,.15)', padding: '2px 5px', borderRadius: '4px'}}>admin@gmail.com</code> / <code style={{background: 'rgba(148,163,184,.15)', padding: '2px 5px', borderRadius: '4px'}}>admin123</code>
        </p>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email-address">Email address</label>
            <input
              id="email-address"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="input"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p style={{ fontSize: '14px', textAlign: 'center', color: 'var(--danger)', margin: '16px 0 0' }}>{error}</p>}

          <div className="actions" style={{ marginTop: '1.5rem' }}>
            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary"
              style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
            >
              {isLoading && <Spinner size="sm" />}
              <span>Sign in</span>
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default Login;
