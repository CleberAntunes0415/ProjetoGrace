import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AppShell() {
  const { user, logout } = useAuth();

  return (
    <div className="layout">
      <nav className="layout-nav" aria-label="Principal">
        <div className="layout-nav-brand">
          <span className="layout-nav-logo">Rede Assistência</span>
          <div className="layout-nav-tagline">Colaboração profissional</div>
          <div className="layout-nav-user">{user?.name}</div>
        </div>
        <NavLink to="/" end>
          Início
        </NavLink>
        <NavLink to="/comunicacao">Comunicação</NavLink>
        <NavLink to="/casos">Gestão de casos</NavLink>
        <NavLink to="/materiais">Materiais</NavLink>
        <button
          type="button"
          className="btn btn-ghost layout-nav-logout"
          onClick={logout}
        >
          Sair
        </button>
      </nav>
      <main className="layout-main" id="conteudo-principal">
        <Outlet />
      </main>
    </div>
  );
}
