import { Router } from 'express';
import { authMiddleware } from '../auth.js';
import * as conv from '../services/conversations.js';
import { emitNewMessage } from '../realtime.js';

const r = Router();
r.use(authMiddleware);

r.get('/', (req, res) => {
  res.json(conv.listConversationsForUser(req.user.id));
});

r.post('/direct', (req, res) => {
  const { otherUserId } = req.body || {};
  const oid = Number(otherUserId);
  if (!oid) return res.status(400).json({ error: 'otherUserId inválido' });
  try {
    const id = conv.getOrCreateDirect(req.user.id, oid);
    res.json({ id });
  } catch (e) {
    res.status(400).json({ error: e.message || 'Não foi possível criar conversa' });
  }
});

r.post('/group', (req, res) => {
  const { name, memberIds = [] } = req.body || {};
  const ids = [...new Set(memberIds.map(Number).filter(Boolean))].filter(
    (id) => id !== req.user.id
  );
  if (!name?.trim()) {
    return res.status(400).json({ error: 'Nome do grupo é obrigatório' });
  }
  const id = conv.createConversation({
    type: 'group',
    name: name.trim(),
    createdBy: req.user.id,
    memberIds: ids,
  });
  res.status(201).json({ id });
});

r.get('/:id', (req, res) => {
  const detail = conv.getConversationDetail(Number(req.params.id), req.user.id);
  if (!detail) return res.status(404).json({ error: 'Conversa não encontrada' });
  res.json(detail);
});

r.get('/:id/messages', (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 100, 200);
  const beforeId = req.query.before ? Number(req.query.before) : undefined;
  const msgs = conv.listMessages(Number(req.params.id), req.user.id, {
    limit,
    beforeId,
  });
  if (msgs === null) return res.status(404).json({ error: 'Sem acesso' });
  res.json(msgs);
});

r.post('/:id/messages', (req, res) => {
  const content = req.body?.content;
  if (!content || !String(content).trim()) {
    return res.status(400).json({ error: 'Mensagem vazia' });
  }
  const convId = Number(req.params.id);
  const msg = conv.addMessage(convId, req.user.id, String(content));
  if (!msg) return res.status(404).json({ error: 'Sem acesso' });
  emitNewMessage(convId, msg);
  res.status(201).json(msg);
});

export default r;
