import { Router } from 'express';
import { authMiddleware } from '../auth.js';
import * as cases from '../services/cases.js';

const r = Router();
r.use(authMiddleware);

r.get('/', (req, res) => {
  res.json(cases.listCasesForUser(req.user.id));
});

r.post('/', (req, res) => {
  const { title, description, assignedTo, collaboratorIds } = req.body || {};
  if (!title?.trim()) {
    return res.status(400).json({ error: 'Título é obrigatório' });
  }
  const id = cases.createCase({
    userId: req.user.id,
    title,
    description,
    assignedTo: assignedTo ? Number(assignedTo) : null,
    collaboratorIds: Array.isArray(collaboratorIds)
      ? collaboratorIds.map(Number).filter(Boolean)
      : [],
  });
  res.status(201).json(cases.getCase(id, req.user.id));
});

r.get('/:id', (req, res) => {
  const row = cases.getCase(Number(req.params.id), req.user.id);
  if (!row) return res.status(404).json({ error: 'Caso não encontrado' });
  res.json(row);
});

r.patch('/:id', (req, res) => {
  const fields = req.body || {};
  const payload = {};
  if (fields.title !== undefined) payload.title = String(fields.title).trim();
  if (fields.description !== undefined)
    payload.description = fields.description
      ? String(fields.description).trim()
      : null;
  if (fields.status !== undefined) payload.status = String(fields.status);
  if (fields.assigned_to !== undefined) {
    payload.assigned_to = fields.assigned_to
      ? Number(fields.assigned_to)
      : null;
  }
  const row = cases.updateCase(Number(req.params.id), req.user.id, payload);
  if (!row) return res.status(404).json({ error: 'Caso não encontrado' });
  res.json(row);
});

r.post('/:id/collaborators', (req, res) => {
  const userId = Number(req.body?.userId);
  if (!userId) return res.status(400).json({ error: 'userId inválido' });
  const ok = cases.addCollaborator(
    Number(req.params.id),
    req.user.id,
    userId
  );
  if (!ok) return res.status(404).json({ error: 'Sem permissão ou caso inexistente' });
  res.json(cases.getCase(Number(req.params.id), req.user.id));
});

r.get('/:id/notes', (req, res) => {
  const notes = cases.listNotes(Number(req.params.id), req.user.id);
  if (notes === null) return res.status(404).json({ error: 'Sem acesso' });
  res.json(notes);
});

r.post('/:id/notes', (req, res) => {
  const content = req.body?.content;
  if (!content?.trim()) return res.status(400).json({ error: 'Texto obrigatório' });
  const note = cases.addNote(
    Number(req.params.id),
    req.user.id,
    String(content)
  );
  if (!note) return res.status(404).json({ error: 'Sem acesso' });
  res.status(201).json(note);
});

export default r;
