import db from '../db.js';

function canAccessCase(userId, caseId) {
  const c = db.prepare(`SELECT * FROM cases WHERE id = ?`).get(caseId);
  if (!c) return null;
  if (c.created_by === userId || c.assigned_to === userId) return c;
  const collab = db
    .prepare(
      `SELECT 1 FROM case_collaborators WHERE case_id = ? AND user_id = ?`
    )
    .get(caseId, userId);
  if (collab) return c;
  return null;
}

export function listCasesForUser(userId) {
  return db
    .prepare(
      `
    SELECT DISTINCT c.*,
      u1.name AS created_by_name,
      u2.name AS assigned_to_name
    FROM cases c
    LEFT JOIN users u1 ON u1.id = c.created_by
    LEFT JOIN users u2 ON u2.id = c.assigned_to
    LEFT JOIN case_collaborators cc ON cc.case_id = c.id
    WHERE c.created_by = ? OR c.assigned_to = ? OR cc.user_id = ?
    ORDER BY c.updated_at DESC
  `
    )
    .all(userId, userId, userId);
}

export function getCase(caseId, userId) {
  const c = canAccessCase(userId, caseId);
  if (!c) return null;
  const row = db
    .prepare(
      `
    SELECT c.*, u1.name AS created_by_name, u2.name AS assigned_to_name
    FROM cases c
    LEFT JOIN users u1 ON u1.id = c.created_by
    LEFT JOIN users u2 ON u2.id = c.assigned_to
    WHERE c.id = ?
  `
    )
    .get(caseId);
  const collaborators = db
    .prepare(
      `
    SELECT u.id, u.name, u.email FROM case_collaborators cc
    JOIN users u ON u.id = cc.user_id WHERE cc.case_id = ?
  `
    )
    .all(caseId);
  return { ...row, collaborators };
}

export function createCase({
  userId,
  title,
  description,
  assignedTo,
  collaboratorIds = [],
}) {
  const insert = db.prepare(
    `INSERT INTO cases (title, description, created_by, assigned_to) VALUES (?, ?, ?, ?)`
  );
  const addCollab = db.prepare(
    `INSERT OR IGNORE INTO case_collaborators (case_id, user_id) VALUES (?, ?)`
  );
  const tx = db.transaction(() => {
    const info = insert.run(
      title.trim(),
      description?.trim() || null,
      userId,
      assignedTo || null
    );
    const id = info.lastInsertRowid;
    for (const uid of collaboratorIds) {
      if (uid && uid !== userId) addCollab.run(id, uid);
    }
    return id;
  });
  return tx();
}

export function updateCase(caseId, userId, fields) {
  const c = canAccessCase(userId, caseId);
  if (!c) return null;
  const allowed = ['title', 'description', 'status', 'assigned_to'];
  const sets = [];
  const vals = [];
  for (const k of allowed) {
    if (fields[k] !== undefined) {
      sets.push(`${k} = ?`);
      vals.push(fields[k]);
    }
  }
  if (!sets.length) return getCase(caseId, userId);
  sets.push(`updated_at = datetime('now')`);
  vals.push(caseId);
  db.prepare(`UPDATE cases SET ${sets.join(', ')} WHERE id = ?`).run(...vals);
  return getCase(caseId, userId);
}

export function addCollaborator(caseId, userId, targetUserId) {
  const c = canAccessCase(userId, caseId);
  if (!c) return false;
  if (targetUserId === c.created_by) return true;
  db.prepare(
    `INSERT OR IGNORE INTO case_collaborators (case_id, user_id) VALUES (?, ?)`
  ).run(caseId, targetUserId);
  db.prepare(`UPDATE cases SET updated_at = datetime('now') WHERE id = ?`).run(
    caseId
  );
  return true;
}

export function listNotes(caseId, userId) {
  if (!canAccessCase(userId, caseId)) return null;
  return db
    .prepare(
      `
    SELECT n.*, u.name AS author_name
    FROM case_notes n
    JOIN users u ON u.id = n.user_id
    WHERE n.case_id = ?
    ORDER BY n.created_at ASC
  `
    )
    .all(caseId);
}

export function addNote(caseId, userId, content) {
  if (!canAccessCase(userId, caseId)) return null;
  const r = db
    .prepare(
      `INSERT INTO case_notes (case_id, user_id, content) VALUES (?, ?, ?)`
    )
    .run(caseId, userId, content.trim());
  db.prepare(`UPDATE cases SET updated_at = datetime('now') WHERE id = ?`).run(
    caseId
  );
  return db
    .prepare(
      `
    SELECT n.*, u.name AS author_name FROM case_notes n
    JOIN users u ON u.id = n.user_id WHERE n.id = ?
  `
    )
    .get(r.lastInsertRowid);
}
