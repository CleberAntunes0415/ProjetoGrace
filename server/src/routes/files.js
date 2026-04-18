import { Router } from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { v4 as uuid } from 'uuid';
import { authMiddleware } from '../auth.js';
import * as filesSvc from '../services/files.js';
import { userInConversation } from '../services/conversations.js';
import { canAccessCaseForFile } from '../services/fileAccess.js';

const r = Router();

function uploadsDir() {
  const dir = path.join(process.cwd(), 'uploads');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    cb(null, uploadsDir());
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname || '') || '';
    cb(null, `${uuid()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
});

r.use(authMiddleware);

r.get('/', (req, res) => {
  const list = filesSvc.listFilesForUser(req.user.id);
  res.json(list);
});

r.post('/', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Arquivo obrigatório' });
  const visibility = req.body.visibility || 'private';
  if (!['private', 'conversation', 'case'].includes(visibility)) {
    fs.unlinkSync(req.file.path);
    return res.status(400).json({ error: 'visibility inválida' });
  }
  let conversationId = req.body.conversationId
    ? Number(req.body.conversationId)
    : null;
  let caseId = req.body.caseId ? Number(req.body.caseId) : null;

  if (visibility === 'conversation') {
    if (!conversationId) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'conversationId obrigatório' });
    }
    if (!userInConversation(req.user.id, conversationId)) {
      fs.unlinkSync(req.file.path);
      return res.status(403).json({ error: 'Sem acesso à conversa' });
    }
    caseId = null;
  } else if (visibility === 'case') {
    if (!caseId) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'caseId obrigatório' });
    }
    if (!canAccessCaseForFile(req.user.id, caseId)) {
      fs.unlinkSync(req.file.path);
      return res.status(403).json({ error: 'Sem acesso ao caso' });
    }
    conversationId = null;
  } else {
    conversationId = null;
    caseId = null;
  }

  const id = filesSvc.insertFileRecord({
    original_name: req.file.originalname,
    storage_name: req.file.filename,
    mime_type: req.file.mimetype,
    size: req.file.size,
    uploaded_by: req.user.id,
    visibility,
    conversation_id: conversationId,
    case_id: caseId,
  });

  res.status(201).json(filesSvc.getFileRecord(id));
});

r.get('/:id/download', (req, res) => {
  const file = filesSvc.getFileRecord(Number(req.params.id));
  if (!file) return res.status(404).json({ error: 'Arquivo não encontrado' });
  if (!filesSvc.userCanDownloadFile(req.user.id, file)) {
    return res.status(403).json({ error: 'Sem permissão' });
  }
  const full = path.join(uploadsDir(), file.storage_name);
  if (!fs.existsSync(full)) return res.status(404).json({ error: 'Arquivo ausente' });
  res.download(full, file.original_name);
});

export default r;
