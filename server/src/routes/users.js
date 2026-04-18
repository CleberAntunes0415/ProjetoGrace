import { Router } from 'express';
import db from '../db.js';
import { authMiddleware } from '../auth.js';

const r = Router();
r.use(authMiddleware);

r.get('/', (req, res) => {
  const q = (req.query.q || '').trim().toLowerCase();
  let rows;
  if (q) {
    rows = db
      .prepare(
        `
      SELECT id, email, name, role FROM users
      WHERE id != ? AND (LOWER(name) LIKE ? OR LOWER(email) LIKE ?)
      ORDER BY name LIMIT 50
    `
      )
      .all(req.user.id, `%${q}%`, `%${q}%`);
  } else {
    rows = db
      .prepare(
        `
      SELECT id, email, name, role FROM users WHERE id != ? ORDER BY name LIMIT 50
    `
      )
      .all(req.user.id);
  }
  res.json(rows);
});

export default r;
