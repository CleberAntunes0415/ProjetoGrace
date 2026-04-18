import { useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { api, getToken } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ComunicacaoPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [users, setUsers] = useState([]);
  const [userQuery, setUserQuery] = useState('');
  const [groupName, setGroupName] = useState('');
  const [groupMembers, setGroupMembers] = useState([]);
  const [error, setError] = useState('');
  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  const activeConv = useMemo(
    () => conversations.find((c) => c.id === activeId),
    [conversations, activeId]
  );

  async function refreshConversations() {
    const list = await api('/conversations');
    setConversations(list);
    if (!activeId && list.length) setActiveId(list[0].id);
  }

  useEffect(() => {
    refreshConversations().catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    const token = getToken();
    const s = io({
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = s;
    s.on('message', (msg) => {
      setMessages((prev) => {
        if (msg.conversation_id !== activeIdRef.current) return prev;
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    });
    return () => {
      s.disconnect();
    };
  }, []);

  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;

  useEffect(() => {
    const s = socketRef.current;
    if (!s || !activeId) return;
    s.emit('join_conversation', activeId);
    return () => {
      s.emit('leave_conversation', activeId);
    };
  }, [activeId]);

  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const msgs = await api(`/conversations/${activeId}/messages`);
        if (!cancelled) setMessages(msgs);
      } catch (e) {
        if (!cancelled) setError(e.message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeId]);

  async function loadUsers() {
    const q = userQuery.trim();
    const list = await api(`/users${q ? `?q=${encodeURIComponent(q)}` : ''}`);
    setUsers(list);
  }

  useEffect(() => {
    const t = setTimeout(() => {
      loadUsers().catch(() => {});
    }, 300);
    return () => clearTimeout(t);
  }, [userQuery]);

  async function startDirect(otherId) {
    setError('');
    try {
      const { id } = await api('/conversations/direct', {
        method: 'POST',
        body: JSON.stringify({ otherUserId: otherId }),
      });
      await refreshConversations();
      setActiveId(id);
    } catch (e) {
      setError(e.body?.error || e.message);
    }
  }

  async function createGroup(e) {
    e.preventDefault();
    setError('');
    try {
      const { id } = await api('/conversations/group', {
        method: 'POST',
        body: JSON.stringify({
          name: groupName,
          memberIds: groupMembers,
        }),
      });
      setGroupName('');
      setGroupMembers([]);
      await refreshConversations();
      setActiveId(id);
    } catch (e) {
      setError(e.body?.error || e.message);
    }
  }

  function toggleMember(id) {
    setGroupMembers((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function sendMessage(e) {
    e.preventDefault();
    if (!text.trim() || !activeId) return;
    setError('');
    try {
      const msg = await api(`/conversations/${activeId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ content: text }),
      });
      setText('');
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    } catch (e) {
      setError(e.body?.error || e.message);
    }
  }

  return (
    <>
      <header className="page-header">
        <h1 className="page-title">Comunicação</h1>
        <p className="page-desc">
          Conversas diretas e grupos. Mensagens são entregues em tempo real aos membros
          da conversa.
        </p>
      </header>
      {error ? (
        <div className="error-banner" role="alert">
          {error}
        </div>
      ) : null}

      <div className="chat-grid">
        <div className="card chat-sidebar">
          <h2 className="sr-only">Suas conversas</h2>
          <ul className="conv-list">
            {conversations.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className={`btn btn-secondary conv-list-btn${activeId === c.id ? ' is-active' : ''}`}
                  onClick={() => setActiveId(c.id)}
                >
                  <span>
                    {c.type === 'group'
                      ? c.name || 'Grupo'
                      : `Conversa #${c.id}`}
                  </span>
                  {c.last_message ? (
                    <span className="convo-preview">{c.last_message}</span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>

          <hr className="divider" />

          <h3 className="section-title">Nova conversa direta</h3>
          <label htmlFor="busca-colega" className="sr-only">
            Buscar colega
          </label>
          <input
            id="busca-colega"
            className="input"
            placeholder="Buscar por nome ou e-mail"
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
            aria-describedby="dica-colega"
          />
          <p id="dica-colega" className="field-hint">
            Selecione um profissional para abrir ou retomar o chat.
          </p>
          <ul className="user-picker-list">
            {users.map((u) => (
              <li key={u.id}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => startDirect(u.id)}
                >
                  {u.name}
                </button>
              </li>
            ))}
          </ul>

          <hr className="divider" />

          <h3 className="section-title">Novo grupo</h3>
          <form onSubmit={createGroup}>
            <label htmlFor="nome-grupo">Nome do grupo</label>
            <div className="field-stack-tight">
              <input
                id="nome-grupo"
                className="input"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                required
              />
            </div>
            <fieldset className="form-fieldset">
              <legend>Membros</legend>
              {users.slice(0, 12).map((u) => (
                <label key={u.id} className="form-check">
                  <input
                    type="checkbox"
                    checked={groupMembers.includes(u.id)}
                    onChange={() => toggleMember(u.id)}
                  />
                  {u.name}
                </label>
              ))}
            </fieldset>
            <button type="submit" className="btn btn-primary mt-sm">
              Criar grupo
            </button>
          </form>
        </div>

        <div className="card chat-main">
          {!activeId ? (
            <p className="chat-main-empty">Selecione ou inicie uma conversa.</p>
          ) : (
            <>
              <header className="chat-header">
                <h2>
                  {activeConv?.type === 'group'
                    ? activeConv?.name || 'Grupo'
                    : 'Conversa direta'}
                </h2>
                <p className="chat-header-meta">ID da conversa: {activeId}</p>
              </header>
              <div
                className="msg-list"
                role="log"
                aria-live="polite"
                aria-relevant="additions"
              >
                {messages.map((m) => {
                  const mine = m.user_id === user?.id;
                  return (
                    <article key={m.id} className={`msg ${mine ? 'me' : ''}`}>
                      <div className="msg-meta">
                        {mine ? 'Você' : m.author_name} —{' '}
                        {new Date(m.created_at).toLocaleString('pt-BR')}
                      </div>
                      <div>{m.content}</div>
                    </article>
                  );
                })}
                <div ref={bottomRef} />
              </div>
              <form className="chat-composer" onSubmit={sendMessage}>
                <label htmlFor="msg-text" className="sr-only">
                  Mensagem
                </label>
                <input
                  id="msg-text"
                  className="input"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Digite sua mensagem"
                  autoComplete="off"
                />
                <button type="submit" className="btn btn-primary">
                  Enviar
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </>
  );
}
