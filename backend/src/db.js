import 'dotenv/config';
import bcrypt from 'bcryptjs';
import pg from 'pg';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

const seedReviews = [
  {
    customer_name: 'Анна',
    rating: 5,
    comment: 'Очень быстро помогли с заказом, все было удобно.',
    private_comment: null
  },
  {
    customer_name: 'Игорь',
    rating: 2,
    comment: 'Долго ждал ответа менеджера.',
    private_comment: 'Хотелось бы получать статус заказа без звонка.'
  },
  {
    customer_name: 'Марина',
    rating: 4,
    comment: 'Хороший сервис, вернусь еще.',
    private_comment: null
  },
  {
    customer_name: null,
    rating: 3,
    comment: 'В целом нормально, но было сложно найти вход.',
    private_comment: 'Нужна более заметная навигация на месте.'
  }
];

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id SERIAL PRIMARY KEY,
      customer_name TEXT,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      comment TEXT,
      private_comment TEXT,
      source TEXT NOT NULL DEFAULT 'qr',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await ensureAdmin();
  await ensureSeedReviews();
}

async function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL || 'admin@reviewbridge.local';
  const password = process.env.ADMIN_PASSWORD || 'admin12345';
  const passwordHash = await bcrypt.hash(password, 10);

  await pool.query(
    `
      INSERT INTO admins (email, password_hash)
      VALUES ($1, $2)
      ON CONFLICT (email) DO NOTHING
    `,
    [email, passwordHash]
  );
}

async function ensureSeedReviews() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM reviews');
  if (rows[0].count > 0) return;

  for (const review of seedReviews) {
    await pool.query(
      `
        INSERT INTO reviews (customer_name, rating, comment, private_comment)
        VALUES ($1, $2, $3, $4)
      `,
      [review.customer_name, review.rating, review.comment, review.private_comment]
    );
  }
}
