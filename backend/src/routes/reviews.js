import express from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

export const reviewsRouter = express.Router();

reviewsRouter.post('/', async (req, res, next) => {
  try {
    const { customerName, rating, comment, privateComment } = req.body;
    const normalizedRating = Number(rating);

    if (!Number.isInteger(normalizedRating) || normalizedRating < 1 || normalizedRating > 5) {
      return res.status(400).json({ message: 'Выберите оценку от 1 до 5.' });
    }

    if (normalizedRating <= 3 && !String(privateComment || comment || '').trim()) {
      return res.status(400).json({ message: 'Расскажите, что можно улучшить.' });
    }

    const { rows } = await pool.query(
      `
        INSERT INTO reviews (customer_name, rating, comment, private_comment)
        VALUES ($1, $2, $3, $4)
        RETURNING *
      `,
      [
        cleanText(customerName),
        normalizedRating,
        cleanText(comment),
        normalizedRating <= 3 ? cleanText(privateComment || comment) : null
      ]
    );

    res.status(201).json({
      review: mapReview(rows[0]),
      nextAction:
        normalizedRating >= 4
          ? {
              type: 'public_review',
              url: process.env.PUBLIC_REVIEW_URL || 'https://www.google.com'
            }
          : {
              type: 'private_follow_up'
            }
    });
  } catch (error) {
    next(error);
  }
});

reviewsRouter.get('/', requireAuth, async (req, res, next) => {
  try {
    const rating = Number(req.query.rating);
    const hasRatingFilter = Number.isInteger(rating) && rating >= 1 && rating <= 5;
    const params = hasRatingFilter ? [rating] : [];

    const { rows } = await pool.query(
      `
        SELECT *
        FROM reviews
        ${hasRatingFilter ? 'WHERE rating = $1' : ''}
        ORDER BY created_at DESC
      `,
      params
    );

    res.json({ reviews: rows.map(mapReview) });
  } catch (error) {
    next(error);
  }
});

reviewsRouter.get('/stats', requireAuth, async (_req, res, next) => {
  try {
    const summary = await pool.query(`
      SELECT
        COUNT(*)::int AS total,
        COALESCE(ROUND(AVG(rating)::numeric, 2), 0)::float AS average
      FROM reviews
    `);

    const distribution = await pool.query(`
      SELECT rating, COUNT(*)::int AS count
      FROM reviews
      GROUP BY rating
      ORDER BY rating DESC
    `);

    const counts = [5, 4, 3, 2, 1].map((rating) => ({
      rating,
      count: distribution.rows.find((row) => row.rating === rating)?.count || 0
    }));

    res.json({
      total: summary.rows[0].total,
      average: summary.rows[0].average,
      distribution: counts
    });
  } catch (error) {
    next(error);
  }
});

reviewsRouter.get('/collection-link', requireAuth, (_req, res) => {
  res.json({
    reviewUrl: process.env.CLIENT_REVIEW_URL || 'http://localhost:5173/review',
    publicReviewUrl: process.env.PUBLIC_REVIEW_URL || 'https://www.google.com'
  });
});

function cleanText(value) {
  const text = String(value || '').trim();
  return text.length ? text.slice(0, 1200) : null;
}

function mapReview(row) {
  return {
    id: row.id,
    customerName: row.customer_name,
    rating: row.rating,
    comment: row.comment,
    privateComment: row.private_comment,
    source: row.source,
    createdAt: row.created_at
  };
}
