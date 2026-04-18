import 'dotenv/config';
import { migrate } from './db.js';
import db from './db.js';
import { hashPassword } from './auth.js';

migrate();

const demo = [
  {
    email: 'maria.silva@exemplo.org',
    password: 'demo123',
    name: 'Maria Silva',
  },
  {
    email: 'joao.santos@exemplo.org',
    password: 'demo123',
    name: 'João Santos',
  },
  {
    email: 'ana.costa@exemplo.org',
    password: 'demo123',
    name: 'Ana Costa',
  },
];

const insert = db.prepare(
  `INSERT OR IGNORE INTO users (email, password_hash, name) VALUES (?, ?, ?)`
);

for (const u of demo) {
  insert.run(u.email, hashPassword(u.password), u.name);
}

console.log('Seed concluído. Usuários de demonstração (senha demo123):');
for (const u of demo) console.log(`  ${u.email}`);
