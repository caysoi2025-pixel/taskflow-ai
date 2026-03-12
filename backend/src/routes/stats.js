const express = require('express');
const { pool } = require('../db/pool');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

// GET /api/stats
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        COUNT(*) FILTER (WHERE TRUE)          AS total,
        COUNT(*) FILTER (WHERE status = 'done')  AS done,
        COUNT(*) FILTER (WHERE status = 'doing') AS doing,
        COUNT(*) FILTER (WHERE status = 'todo')  AS todo
       FROM tasks WHERE user_id = $1`,
      [req.user.id]
    );
    const row = result.rows[0];
    res.json({
      total: parseInt(row.total),
      done: parseInt(row.done),
      doing: parseInt(row.doing),
      todo: parseInt(row.todo),
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
