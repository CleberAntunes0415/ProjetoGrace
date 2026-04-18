import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { migrate } from './db.js';
import { verifyToken } from './auth.js';
import { userInConversation } from './services/conversations.js';
import { setIo } from './realtime.js';

import authRoutes from './routes/auth.js';
import usersRoutes from './routes/users.js';
import convRoutes from './routes/conversations.js';
import casesRoutes from './routes/cases.js';
import filesRoutes from './routes/files.js';

migrate();

const app = express();
const httpServer = createServer(app);
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const io = new Server(httpServer, {
  cors: { origin: clientOrigin, credentials: true },
});
setIo(io);

io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('auth'));
    const decoded = verifyToken(token);
    socket.userId = decoded.sub;
    socket.userName = decoded.name;
    next();
  } catch {
    next(new Error('auth'));
  }
});

io.on('connection', (socket) => {
  socket.on('join_conversation', (rawId) => {
    const convId = Number(rawId);
    if (!convId || !userInConversation(socket.userId, convId)) return;
    socket.join(`conv:${convId}`);
  });
  socket.on('leave_conversation', (rawId) => {
    const convId = Number(rawId);
    if (convId) socket.leave(`conv:${convId}`);
  });
});

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: clientOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 80,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/auth', authLimiter);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'assistencia-social-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/conversations', convRoutes);
app.use('/api/cases', casesRoutes);
app.use('/api/files', filesRoutes);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir =
  process.env.CLIENT_DIST ||
  path.resolve(__dirname, '../../client/dist');
const serveStatic =
  process.env.SERVE_STATIC === '1' || process.env.SERVE_STATIC === 'true';

if (serveStatic && fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ error: 'Não encontrado' });
    }
    res.sendFile(path.join(distDir, 'index.html'), (err) => {
      if (err) next(err);
    });
  });
}

const PORT = Number(process.env.PORT) || 4000;
httpServer.listen(PORT, () => {
  console.log(`API em http://localhost:${PORT}`);
  if (serveStatic && fs.existsSync(distDir)) {
    console.log(`Interface estática: ${distDir}`);
  }
});
