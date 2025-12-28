const express = require('express');
const { Task } = require('../models');
const authenticate = require('../middleware/auth');
const { body, param, query, validationResult } = require('express-validator');

const router = express.Router();
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const VALID_STATUSES = ['pending', 'in_progress', 'done'];

const DEFAULT_PAGE_SIZE = 8;

router.use(authenticate);

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }
  next();
};

router.post(
  '/',
  body('title').trim().notEmpty().withMessage('Title is required').escape(),
  body('description').optional().trim().escape(),
  body('status').optional().isIn(VALID_STATUSES).withMessage('Invalid status'),
  handleValidation,
  asyncHandler(async (req, res) => {
    const { title, description, status } = req.body;

    const task = await Task.create({
      title,
      description,
      status: status || 'pending',
      user_id: req.user.id
    });

    return res.status(201).json(task);
  })
);

router.get(
  '/',
  query('page').optional().toInt().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().toInt().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  handleValidation,
  asyncHandler(async (req, res) => {
    const rawPage = parseInt(req.query.page, 10);
    const rawLimit = parseInt(req.query.limit, 10);
    const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
    const limit = Number.isInteger(rawLimit) && rawLimit > 0 ? rawLimit : DEFAULT_PAGE_SIZE;
    const offset = (page - 1) * limit;

    const { count, rows } = await Task.findAndCountAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
      limit,
      offset
    });

    const totalPages = Math.max(1, Math.ceil(count / limit));

    res.json({
      data: rows,
      meta: {
        total: count,
        limit,
        page,
        totalPages
      }
    });
  })
);

router.put(
  '/:id',
  param('id').toInt().isInt({ min: 1 }).withMessage('Invalid id'),
  body('title').optional().trim().escape(),
  body('description').optional().trim().escape(),
  body('status').optional().isIn(VALID_STATUSES).withMessage('Invalid status'),
  handleValidation,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { title, description, status } = req.body;

    const task = await Task.findOne({ where: { id, user_id: req.user.id } });
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    task.title = title ?? task.title;
    task.description = description ?? task.description;
    if (status) task.status = status;

    await task.save();
    res.json(task);
  })
);

router.delete(
  '/:id',
  param('id').toInt().isInt({ min: 1 }).withMessage('Invalid id'),
  handleValidation,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const task = await Task.findOne({ where: { id, user_id: req.user.id } });
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await task.destroy();
    res.json({ message: 'Task removed' });
  })
);

module.exports = router;
