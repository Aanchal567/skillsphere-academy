const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { subscribe, sendMessage } = require('../controllers/publicController');

router.post(
  '/newsletter',
  [body('email').trim().isEmail().withMessage('Enter a valid email').normalizeEmail()],
  validate,
  subscribe
);

router.post(
  '/contact',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Please enter your name'),
    body('email').trim().isEmail().withMessage('Enter a valid email').normalizeEmail(),
    body('subject').optional().trim().isLength({ max: 140 }).withMessage('Subject is too long'),
    body('message').trim().isLength({ min: 10, max: 3000 }).withMessage('Message must be 10-3000 characters'),
  ],
  validate,
  sendMessage
);

module.exports = router;
