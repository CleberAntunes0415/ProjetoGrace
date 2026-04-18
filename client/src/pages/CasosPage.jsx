import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

const statuses = [
  { value: 'aberto', label: 'Aberto' },
  { value: 'em_andamento', label: 'Em andamento' },
  { value: 'encerrado', label: 'Encerrado' },
];

export default function CasosPage() {
  const [cases, setCases] = useState([]);
  const [users, setUsers] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [collaborators, setCollaborators] = useState([]);
  const [error, setError] = useState('');

  async function refresh() {
    const list = await api('/cases');
    setCases(list);
  }

  useEffect(() => {
    refresh().catch((e) => setError(e.message));
    api('/users')
      .then(setUsers)
      .catch(() => {});
  }, []);

  function toggleCollab(id) {
    setCollaborators((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function createCase(e) {
    e.preventDefault();
    setError('');
    try {
      await api('/cases', {
        method: 'POST',
        body: JSON.stringify({
          title,
          description,
          assignedTo: assignedTo ? Number(assignedTo) : null,
          collaboratorIds: collaborators,
        }),
      });
      setTitle('');
      setDescription('');
      setAssignedTo('');
      setCollaborators([]);
      await refresh();
    } catch (e) {
      setError(e.body?.error || e.message);
    }
  }

  return (
    <>
      <header className="page-header">
        <h1 className="page-title">Gestão de casos</h1>
        <p className="page-desc">
          Cadastro de casos (assistidos), responsáveis, colaboradores e histórico em notas
          na página do caso.
        </p>
      </header>
      {error ? (
        <div className="error-banner" role="alert">
          {error}
        </div>
      ) : null}

      <div className="detail-grid">
        <section aria-labelledby="lista-casos">
          <h2 id="lista-casos" className="section-title">
            Meus casos
          </h2>
          <ul className="list-plain">
            {cases.map((c) => (
              <li key={c.id}>
                <Link className="card case-card-link" to={`/casos/${c.id}`}>
                  <strong>{c.title}</strong>
                  <div className="case-card-meta">
                    Status: {statuses.find((s) => s.value === c.status)?.label || c.status}
                    {c.assigned_to_name ? ` · Responsável: ${c.assigned_to_name}` : ''}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          {!cases.length ? <p>Nenhum caso ainda. Cadastre o primeiro ao lado.</p> : null}
        </section>

        <section className="card card-pad" aria-labelledby="novo-caso">
          <h2 id="novo-caso" className="section-title">
            Novo caso
          </h2>
          <form onSubmit={createCase}>
            <div className="field-stack-tight">
              <label htmlFor="titulo-caso">Título</label>
              <input
                id="titulo-caso"
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="field-stack-tight">
              <label htmlFor="desc-caso">Descrição / contexto</label>
              <textarea
                id="desc-caso"
                className="textarea"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="field-stack-tight">
              <label htmlFor="resp-caso">Responsável (opcional)</label>
              <select
                id="resp-caso"
                className="select"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
              >
                <option value="">—</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <fieldset className="form-fieldset">
              <legend>Colaboradores</legend>
              {users.map((u) => (
                <label key={u.id} className="form-check">
                  <input
                    type="checkbox"
                    checked={collaborators.includes(u.id)}
                    onChange={() => toggleCollab(u.id)}
                  />
                  {u.name}
                </label>
              ))}
            </fieldset>
            <button type="submit" className="btn btn-primary">
              Salvar caso
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
