import db from '../db.js';

export function userInConversation(userId, conversationId) {
  const row = db
    .prepare(
      `SELECT 1 FROM conversation_members WHERE conversation_id = ? AND user_id = ?`
    )
    .get(conversationId, userId);
  return !!row;
}

export function findDirectConversation(userA, userB) {
  const rows = db
    .prepare(
      `
    SELECT c.id FROM conversations c
    JOIN conversation_members m1 ON m1.conversation_id = c.id AND m1.user_id = ?
    JOIN conversation_members m2 ON m2.conversation_id = c.id AND m2.user_id = ?
    WHERE c.type = 'direct'
  `
    )
    .all(userA, userB);
  return rows[0]?.id ?? null;
}

export function createConversation({ type, name, createdBy, memberIds }) {
  const insert = db.prepare(
    `INSERT INTO conversations (name, type, created_by) VALUES (?, ?, ?)`
  );
  const addMember = db.prepare(
    `INSERT OR IGNORE INTO conversation_members (conversation_id, user_id, role) VALUES (?, ?, ?)`
  );
  const tx = db.transaction(() => {
    const info = insert.run(
      type === 'direct' ? null : name || 'Grupo',
      type,
      createdBy
    );
    const convId = info.lastInsertRowid;
    const ids = new Set([...memberIds, createdBy]);
    for (const uid of ids) {
      addMember.run(convId, uid, uid === createdBy ? 'admin' : 'member');
    }
    return convId;
  });
  return tx();
}

export function getOrCreateDirect(userA, userB) {
  if (userA === userB) throw new Error('Conversa direta requer outro usuário');
  const existing = findDirectConversation(userA, userB);
  if (existing) return existing;
  return createConversation({
    type: 'direct',
    name: null,
    createdBy: userA,
    memberIds: [userB],
  });
}

export function listConversationsForUser(userId) {
  return db
    .prepare(
      `
    SELECT c.id, c.name, c.type, c.created_at,
      (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) AS last_message,
      (SELECT created_at FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) AS last_at
    FROM conversations c
    JOIN conversation_members m ON m.conversation_id = c.id AND m.user_id = ?
    ORDER BY COALESCE(last_at, c.created_at) DESC
  `
    )
    .all(userId);
}

export function getConversationDetail(convId, userId) {
  if (!userInConversation(userId, convId)) return null;
  const conv = db
    .prepare(`SELECT * FROM conversations WHERE id = ?`)
    .get(convId);
  const members = db
    .prepare(
      `
    SELECT u.id, u.name, u.email, m.role
    FROM conversation_members m
    JOIN users u ON u.id = m.user_id
    WHERE m.conversation_id = ?
  `
    )
    .all(convId);
  return { ...conv, members };
}

export function listMessages(convId, userId, { limit = 100, beforeId } = {}) {
  if (!userInConversation(userId, convId)) return null;
  if (beforeId) {
    return db
      .prepare(
        `
      SELECT m.*, u.name AS author_name
      FROM messages m
      JOIN users u ON u.id = m.user_id
      WHERE m.conversation_id = ? AND m.id < ?
      ORDER BY m.created_at DESC
      LIMIT ?
    `
      )
      .all(convId, beforeId, limit)
      .reverse();
  }
  return db
    .prepare(
      `
    SELECT m.*, u.name AS author_name
    FROM messages m
    JOIN users u ON u.id = m.user_id
    WHERE m.conversation_id = ?
    ORDER BY m.created_at DESC
    LIMIT ?
  `
    )
    .all(convId, limit)
    .reverse();
}

export function addMessage(convId, userId, content) {
  if (!userInConversation(userId, convId)) return null;
  const r = db
    .prepare(
      `INSERT INTO messages (conversation_id, user_id, content) VALUES (?, ?, ?)`
    )
    .run(convId, userId, content.trim());
  return db
    .prepare(
      `
    SELECT m.*, u.name AS author_name
    FROM messages m JOIN users u ON u.id = m.user_id WHERE m.id = ?
  `
    )
    .get(r.lastInsertRowid);
}
