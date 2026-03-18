import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (evt) => {
    evt.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      setError(err?.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-panel-illustration">
        <h2>Welcome back to PageTurn.</h2>
        <p>Pick up exactly where you left off. Your next great adventure awaits.</p>
      </div>
      <div className="auth-form-container">
        <header className="page-header">
          <h1>Sign in</h1>
          <p>Access your library and reading progress.</p>
        </header>

        <form className="form" onSubmit={handleSubmit}>
          {error && <div className="panel-error">{error}</div>}

          <label className="field">
            <span>Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </label>

          <button className="button" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>

          <p className="form-footer">
            New to PageTurn? <Link to="/register">Create an account</Link>.
          </p>
        </form>
      </div>
    </div>
  );
}
