import db from '../db.js';
import { userInConversation } from './conversations.js';
import {
  canAccessCaseForFile,
} from './fileAccess.js';

export function insertFileRecord(row) {
  const r = db
    .prepare(
      `
    INSERT INTO files (original_name, storage_name, mime_type, size, uploaded_by, visibility, conversation_id, case_id)
    VALUES (@original_name, @storage_name, @mime_type, @size, @uploaded_by, @visibility, @conversation_id, @case_id)
  `
    )
    .run(row);
  return r.lastInsertRowid;
}

export function getFileRecord(id) {
  return db.prepare(`SELECT * FROM files WHERE id = ?`).get(id);
}

export function listFilesForUser(userId) {
  const convIds = db
    .prepare(
      `SELECT conversation_id FROM conversation_members WHERE user_id = ?`
    )
    .all(userId)
    .map((r) => r.conversation_id);
  const caseRows = db
    .prepare(
      `
    SELECT id FROM cases WHERE created_by = ? OR assigned_to = ?
    UNION
    SELECT case_id AS id FROM case_collaborators WHERE user_id = ?
  `
    )
    .all(userId, userId, userId);
  const caseIds = [...new Set(caseRows.map((r) => r.id))];

  const files = db.prepare(`SELECT * FROM files ORDER BY created_at DESC`).all();
  return files.filter((f) => {
    if (f.uploaded_by === userId) return true;
    if (f.visibility === 'private') return false;
    if (f.visibility === 'conversation' && f.conversation_id) {
      return convIds.includes(f.conversation_id);
    }
    if (f.visibility === 'case' && f.case_id) {
      return caseIds.includes(f.case_id);
    }
    return false;
  });
}

export function userCanDownloadFile(userId, file) {
  if (file.uploaded_by === userId) return true;
  if (file.visibility === 'private') return false;
  if (file.visibility === 'conversation' && file.conversation_id) {
    return userInConversation(userId, file.conversation_id);
  }
  if (file.visibility === 'case' && file.case_id) {
    return canAccessCaseForFile(userId, file.case_id);
  }
  return false;
}
