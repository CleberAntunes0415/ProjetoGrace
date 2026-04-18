import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import AppShell from './layout/AppShell.jsx';
import ComunicacaoPage from './pages/ComunicacaoPage.jsx';
import CasosPage from './pages/CasosPage.jsx';
import CasoDetailPage from './pages/CasoDetailPage.jsx';
import MateriaisPage from './pages/MateriaisPage.jsx';
import InicioPage from './pages/InicioPage.jsx';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="auth-shell" role="status" aria-live="polite">
        <div className="loading-screen">
          <div className="loading-dot" aria-hidden />
          <p>Carregando sessão…</p>
        </div>
      </div>
    );
  }
  if (!user) return <Navigate to="/entrar" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/entrar" element={<LoginPage />} />
      <Route path="/cadastro" element={<RegisterPage />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <AppShell />
          </PrivateRoute>
        }
      >
        <Route index element={<InicioPage />} />
        <Route path="comunicacao" element={<ComunicacaoPage />} />
        <Route path="casos" element={<CasosPage />} />
        <Route path="casos/:id" element={<CasoDetailPage />} />
        <Route path="materiais" element={<MateriaisPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
