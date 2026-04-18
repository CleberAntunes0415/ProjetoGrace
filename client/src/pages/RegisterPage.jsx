import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage() {
  const { user, register } = useAuth();
  const [name, setName] = useState('');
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
      await register({ name, email, password });
    } catch (err) {
      setError(err.body?.error || err.message || 'Não foi possível cadastrar');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-panel">
        <header className="page-header">
          <h1 className="page-title">Cadastro</h1>
          <p className="page-desc">
            Crie sua conta para participar das conversas, casos e compartilhamento de
            materiais.
          </p>
        </header>
        {error ? (
          <div className="error-banner" role="alert">
            {error}
          </div>
        ) : null}
        <form className="card auth-card" onSubmit={onSubmit}>
          <div className="field-stack">
            <label htmlFor="nome">Nome completo</label>
            <input
              id="nome"
              name="name"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="field-stack">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="field-stack">
            <label htmlFor="senha">Senha (mín. 6 caracteres)</label>
            <input
              id="senha"
              name="password"
              type="password"
              autoComplete="new-password"
              className="input"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Criando…' : 'Criar conta'}
          </button>
          <p className="auth-link-row">
            Já tem conta? <Link to="/entrar">Entrar</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
