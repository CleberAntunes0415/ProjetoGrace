import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';

const statuses = [
  { value: 'aberto', label: 'Aberto' },
  { value: 'em_andamento', label: 'Em andamento' },
  { value: 'encerrado', label: 'Encerrado' },
];

export default function CasoDetailPage() {
  const { id } = useParams();
  const caseId = Number(id);
  const [data, setData] = useState(null);
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState('');
  const [users, setUsers] = useState([]);
  const [addUserId, setAddUserId] = useState('');
  const [error, setError] = useState('');

  async function load() {
    const c = await api(`/cases/${caseId}`);
    setData(c);
    const n = await api(`/cases/${caseId}/notes`);
    setNotes(n);
  }

  useEffect(() => {
    api('/users')
      .then(setUsers)
      .catch(() => {});
  }, []);

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, [caseId]);

  async function saveMeta(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    setError('');
    try {
      const updated = await api(`/cases/${caseId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: fd.get('title'),
          description: fd.get('description') || null,
          status: fd.get('status'),
          assigned_to: fd.get('assigned_to') || null,
        }),
      });
      setData(updated);
    } catch (e) {
      setError(e.body?.error || e.message);
    }
  }

  async function addNote(e) {
    e.preventDefault();
    if (!noteText.trim()) return;
    setError('');
    try {
      const note = await api(`/cases/${caseId}/notes`, {
        method: 'POST',
        body: JSON.stringify({ content: noteText }),
      });
      setNotes((prev) => [...prev, note]);
      setNoteText('');
    } catch (e) {
      setError(e.body?.error || e.message);
    }
  }

  async function addCollaborator(e) {
    e.preventDefault();
    if (!addUserId) return;
    setError('');
    try {
      const row = await api(`/cases/${caseId}/collaborators`, {
        method: 'POST',
        body: JSON.stringify({ userId: Number(addUserId) }),
      });
      setData(row);
      setAddUserId('');
    } catch (e) {
      setError(e.body?.error || e.message);
    }
  }

  if (!data) {
    return (
      <div className="loading-screen" role="status" aria-live="polite">
        <div className="loading-dot" aria-hidden />
        <p>Carregando caso…</p>
      </div>
    );
  }

  return (
    <>
      <Link className="link-back" to="/casos">
        ← Voltar aos casos
      </Link>
      <header className="page-header">
        <h1 className="page-title">{data.title}</h1>
        <p className="page-desc">
          Atualize dados do caso, registre notas para histórico e inclua colaboradores. Em{' '}
          <Link to="/materiais">Materiais</Link> você pode anexar arquivos visíveis a quem
          tem acesso a este caso.
        </p>
      </header>
      {error ? (
        <div className="error-banner" role="alert">
          {error}
        </div>
      ) : null}

      <div className="detail-grid">
        <section className="card card-pad">
          <h2 className="section-title">Dados do caso</h2>
          <form onSubmit={saveMeta}>
            <div className="field-stack-tight">
              <label htmlFor="title">Título</label>
              <input
                id="title"
                name="title"
                className="input"
                defaultValue={data.title}
                required
              />
            </div>
            <div className="field-stack-tight">
              <label htmlFor="description">Descrição</label>
              <textarea
                id="description"
                name="description"
                className="textarea"
                defaultValue={data.description || ''}
              />
            </div>
            <div className="field-stack-tight">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                className="select"
                defaultValue={data.status}
              >
                {statuses.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field-stack-tight">
              <label htmlFor="assigned_to">Responsável</label>
              <select
                id="assigned_to"
                name="assigned_to"
                className="select"
                defaultValue={data.assigned_to || ''}
              >
                <option value="">—</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary">
              Salvar alterações
            </button>
          </form>

          <h3 className="section-title section-title-spaced">Colaboradores</h3>
          <ul>
            {data.collaborators?.map((c) => (
              <li key={c.id}>
                {c.name} ({c.email})
              </li>
            ))}
            {!data.collaborators?.length ? <li>Nenhum colaborador adicional.</li> : null}
          </ul>
          <form className="collab-inline-form" onSubmit={addCollaborator}>
            <label htmlFor="novo-colab" className="sr-only">
              Adicionar colaborador
            </label>
            <select
              id="novo-colab"
              className="select"
              value={addUserId}
              onChange={(e) => setAddUserId(e.target.value)}
            >
              <option value="">Selecione…</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
            <button type="submit" className="btn btn-secondary">
              Adicionar
            </button>
          </form>
        </section>

        <section className="card card-pad">
          <h2 className="section-title">Histórico (notas)</h2>
          <ul className="notes-scroll">
            {notes.map((n) => (
              <li key={n.id}>
                <div className="note-meta">
                  {n.author_name} — {new Date(n.created_at).toLocaleString('pt-BR')}
                </div>
                <div>{n.content}</div>
              </li>
            ))}
          </ul>
          <form onSubmit={addNote}>
            <div className="field-stack-tight">
              <label htmlFor="nova-nota">Nova nota</label>
              <textarea
                id="nova-nota"
                className="textarea"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Registrar nota
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
