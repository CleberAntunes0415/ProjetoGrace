import { useEffect, useState } from 'react';
import { api, getToken } from '../api.js';

export default function MateriaisPage() {
  const [files, setFiles] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [cases, setCases] = useState([]);
  const [visibility, setVisibility] = useState('private');
  const [conversationId, setConversationId] = useState('');
  const [caseId, setCaseId] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function refresh() {
    const [f, c, k] = await Promise.all([
      api('/files'),
      api('/conversations'),
      api('/cases'),
    ]);
    setFiles(f);
    setConversations(c);
    setCases(k);
  }

  useEffect(() => {
    refresh().catch((e) => setError(e.message));
  }, []);

  async function onUpload(e) {
    e.preventDefault();
    const input = e.target.querySelector('input[type="file"]');
    const file = input?.files?.[0];
    if (!file) {
      setError('Escolha um arquivo.');
      return;
    }
    setError('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('visibility', visibility);
      if (visibility === 'conversation' && conversationId) {
        fd.append('conversationId', conversationId);
      }
      if (visibility === 'case' && caseId) {
        fd.append('caseId', caseId);
      }
      const token = getToken();
      const res = await fetch('/api/files', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Falha no envio');
      input.value = '';
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  }

  async function downloadFile(id, name) {
    setError('');
    try {
      const token = getToken();
      const res = await fetch(`/api/files/${id}/download`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || 'Download negado');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name || 'arquivo';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <header className="page-header">
        <h1 className="page-title">Materiais compartilhados</h1>
        <p className="page-desc">
          Envie arquivos com visibilidade privada (só você), para membros de uma conversa
          ou para quem tem acesso a um caso. O download exige login e permissão.
        </p>
      </header>
      {error ? (
        <div className="error-banner" role="alert">
          {error}
        </div>
      ) : null}

      <div className="card card-pad upload-card">
        <h2 className="section-title">Enviar arquivo</h2>
        <form onSubmit={onUpload}>
          <label htmlFor="arquivo">Arquivo (máx. 15 MB)</label>
          <input id="arquivo" name="file" type="file" className="file-input" />

          <div className="field-stack-tight">
            <label htmlFor="vis">Quem pode ver</label>
            <select
              id="vis"
              className="select"
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
            >
              <option value="private">Privado (somente eu)</option>
              <option value="conversation">Membros de uma conversa</option>
              <option value="case">Equipe do caso</option>
            </select>
          </div>

          {visibility === 'conversation' ? (
            <div className="field-stack-tight">
              <label htmlFor="conv">Conversa</label>
              <select
                id="conv"
                className="select"
                value={conversationId}
                onChange={(e) => setConversationId(e.target.value)}
                required
              >
                <option value="">Selecione…</option>
                {conversations.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.type === 'group' ? c.name || `Grupo #${c.id}` : `Conversa #${c.id}`}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          {visibility === 'case' ? (
            <div className="field-stack-tight">
              <label htmlFor="caso">Caso</label>
              <select
                id="caso"
                className="select"
                value={caseId}
                onChange={(e) => setCaseId(e.target.value)}
                required
              >
                <option value="">Selecione…</option>
                {cases.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.title}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <button type="submit" className="btn btn-primary" disabled={uploading}>
            {uploading ? 'Enviando…' : 'Enviar'}
          </button>
        </form>
      </div>

      <section aria-labelledby="lista-arquivos">
        <h2 id="lista-arquivos" className="section-title">
          Arquivos acessíveis a você
        </h2>
        <ul className="list-plain">
          {files.map((f) => (
            <li key={f.id}>
              <div className="card file-row">
                <strong>{f.original_name}</strong>
                <div className="file-meta">
                  {f.visibility === 'private'
                    ? 'Privado'
                    : f.visibility === 'conversation'
                      ? `Conversa #${f.conversation_id}`
                      : `Caso #${f.case_id}`}{' '}
                  · {(f.size / 1024).toFixed(1)} KB ·{' '}
                  {new Date(f.created_at).toLocaleString('pt-BR')}
                </div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => downloadFile(f.id, f.original_name)}
                >
                  Baixar
                </button>
              </div>
            </li>
          ))}
        </ul>
        {!files.length ? <p>Nenhum arquivo listado.</p> : null}
      </section>
    </>
  );
}
