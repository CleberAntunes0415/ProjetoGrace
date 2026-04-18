import db from '../db.js';

export function canAccessCaseForFile(userId, caseId) {
  const c = db.prepare(`SELECT * FROM cases WHERE id = ?`).get(caseId);
  if (!c) return false;
  if (c.created_by === userId || c.assigned_to === userId) return true;
  const collab = db
    .prepare(
      `SELECT 1 FROM case_collaborators WHERE case_id = ? AND user_id = ?`
    )
    .get(caseId, userId);
  return !!collab;
}
