import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { user, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.body?.error || err.message || 'Falha no login');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-panel">
        <header className="page-header">
          <h1 className="page-title">Entrar</h1>
          <p className="page-desc">
            Acesse a plataforma segura de comunicação e colaboração entre assistentes
            sociais.
          </p>
        </header>
        {error ? (
          <div className="error-banner" role="alert">
            {error}
          </div>
        ) : null}
        <form className="card auth-card" onSubmit={onSubmit}>
          <div className="field-stack">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="field-stack">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              name="password"
              type="password"
              autoComplete="current-password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Entrando…' : 'Entrar'}
          </button>
          <p className="auth-link-row">
            Não tem conta? <Link to="/cadastro">Cadastre-se</Link>
          </p>
          <p className="auth-footnote">
            Demonstração: use um dos e-mails do seed (ex.: maria.silva@exemplo.org) com
            senha <strong>demo123</strong> após rodar <code>npm run seed</code> no servidor.
          </p>
        </form>
      </div>
    </div>
  );
}
