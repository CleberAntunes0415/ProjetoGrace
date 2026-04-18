import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function InicioPage() {
  const { user } = useAuth();
  return (
    <>
      <header className="page-header home-welcome">
        <h1 className="page-title">Olá, {user?.name?.split(' ')[0]}</h1>
        <p className="page-desc">
          Esta plataforma centraliza comunicação, registro de casos e compartilhamento de
          documentos entre profissionais da assistência social, com autenticação e
          permissões de acesso aos arquivos.
        </p>
      </header>
      <div className="feature-grid">
        <article className="feature-card">
          <h2>
            <Link to="/comunicacao">Comunicação</Link>
          </h2>
          <p>Conversas diretas, grupos e mensagens em tempo real entre a equipe.</p>
        </article>
        <article className="feature-card">
          <h2>
            <Link to="/casos">Gestão de casos</Link>
          </h2>
          <p>Cadastro, histórico em notas e colaboradores por caso.</p>
        </article>
        <article className="feature-card">
          <h2>
            <Link to="/materiais">Materiais</Link>
          </h2>
          <p>Arquivos privados ou compartilhados com a conversa ou com o caso.</p>
        </article>
      </div>
    </>
  );
}
