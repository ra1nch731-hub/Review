import cors from 'cors';
import express from 'express';
import { initDb, pool } from './db.js';
import { authRouter } from './routes/auth.js';
import { reviewsRouter } from './routes/reviews.js';

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173'
  })
);
app.use(express.json({ limit: '32kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'Review' });
});

app.use('/api/auth', authRouter);
app.use('/api/reviews', reviewsRouter);

app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.path} not found.` });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: 'Не удалось выполнить запрос. Попробуйте позже.' });
});

async function start() {
  try {
    await initDb();
    app.listen(port, () => {
      console.log(`Review API is running on port ${port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    await pool.end();
    process.exit(1);
  }
}

start();
