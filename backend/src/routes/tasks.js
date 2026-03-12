const express = require('express');
const { body, param, validationResult } = require('express-validator');
const { pool } = require('../db/pool');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// All task routes require auth
router.use(authMiddleware);

// GET /api/tasks
router.get('/', async (req, res) => {
  const { status, priority } = req.query;
  const userId = req.user.id;

  let query = 'SELECT * FROM tasks WHERE user_id = $1';
  const params = [userId];

  if (status) {
    params.push(status);
    query += ` AND status = $${params.length}`;
  }
  if (priority) {
    params.push(priority);
    query += ` AND priority = $${params.length}`;
  }
  query += ' ORDER BY created_at DESC';

  try {
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Get tasks error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/tasks
router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('priority').optional().isIn(['high', 'medium', 'low', 'none']),
    body('status').optional().isIn(['todo', 'doing', 'done']),
    body('due_date').optional({ nullable: true }).isISO8601().toDate(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { title, priority = 'medium', status = 'todo', due_date = null } = req.body;
    try {
      const result = await pool.query(
        `INSERT INTO tasks (user_id, title, priority, status, due_date)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [req.user.id, title, priority, status, due_date]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error('Create task error:', err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// PUT /api/tasks/:id
router.put(
  '/:id',
  [
    param('id').isInt(),
    body('title').optional().trim().notEmpty(),
    body('priority').optional().isIn(['high', 'medium', 'low', 'none']),
    body('status').optional().isIn(['todo', 'doing', 'done']),
    body('due_date').optional({ nullable: true }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { id } = req.params;
    const { title, priority, status, due_date } = req.body;

    try {
      // Verify ownership
      const check = await pool.query(
        'SELECT id FROM tasks WHERE id = $1 AND user_id = $2',
        [id, req.user.id]
      );
      if (check.rows.length === 0) return res.status(404).json({ error: 'Task not found' });

      const result = await pool.query(
        `UPDATE tasks SET
          title = COALESCE($1, title),
          priority = COALESCE($2, priority),
          status = COALESCE($3, status),
          due_date = COALESCE($4, due_date),
          updated_at = NOW()
         WHERE id = $5 AND user_id = $6
         RETURNING *`,
        [title, priority, status, due_date, id, req.user.id]
      );
      res.json(result.rows[0]);
    } catch (err) {
      console.error('Update task error:', err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// PATCH /api/tasks/:id/status
router.patch(
  '/:id/status',
  [
    param('id').isInt(),
    body('status').isIn(['todo', 'doing', 'done']).withMessage('Invalid status'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { id } = req.params;
    const { status } = req.body;

    try {
      const result = await pool.query(
        `UPDATE tasks SET status = $1, updated_at = NOW()
         WHERE id = $2 AND user_id = $3
         RETURNING *`,
        [status, id, req.user.id]
      );
      if (result.rows.length === 0) return res.status(404).json({ error: 'Task not found' });
      res.json(result.rows[0]);
    } catch (err) {
      console.error('Status update error:', err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// DELETE /api/tasks/:id
router.delete('/:id', param('id').isInt(), async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      'DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Task not found' });
    res.json({ message: 'Task deleted', id: result.rows[0].id });
  } catch (err) {
    console.error('Delete task error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
