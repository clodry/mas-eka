const express = require('express');

const { get, incrementAnalyticsCounter, getAnalyticsSummary } = require('../db/database');
const requireAuth = require('../middleware/requireAuth');
const asyncHandler = require('../utils/asyncHandler');
const createRateLimit = require('../middleware/rateLimit');

const router = express.Router();
const viewRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  message: 'Слишком много запросов статистики. Попробуйте позже.'
});

// Эндпоинт открыт для посетителей сайта и ограничен по частоте запросов.

// POST /api/analytics/view — увеличивает агрегированный счётчик статьи.
router.post('/view', viewRateLimit, asyncHandler(async (req, res) => {
  const slug = typeof req.body.slug === 'string' ? req.body.slug.trim() : '';
  if (!slug) return res.status(400).json({ error: 'Не передан slug поста' });

  const post = await get('SELECT id FROM posts WHERE slug = ?', slug);
  if (!post) return res.status(404).json({ error: 'Пост не найден' });

  await incrementAnalyticsCounter({ kind: 'post_view', postId: post.id });
  res.json({ ok: true });
}));

// GET /api/analytics/summary — сводная статистика для админ-панели (только админ)
router.get('/summary', requireAuth, asyncHandler(async (req, res) => {
  res.json(await getAnalyticsSummary());
}));

module.exports = router;
