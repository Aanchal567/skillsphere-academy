const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { getProfile, updateProfile, changePassword } = require('../controllers/studentController');

router.use(protect);

router.get('/profile', getProfile);

router.put(
  '/profile',
  [
    body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'),
    body('phone').optional({ values: 'falsy' }).trim().matches(/^[0-9+\-\s]{7,20}$/).withMessage('Enter a valid phone number'),
    body('bio').optional().trim().isLength({ max: 500 }).withMessage('Bio can be at most 500 characters'),
    body('city').optional().trim().isLength({ max: 80 }).withMessage('City is too long'),
  ],
  validate,
  updateProfile
);

router.put(
  '/password',
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
      .matches(/[A-Za-z]/).withMessage('New password must contain a letter')
      .matches(/\d/).withMessage('New password must contain a number'),
  ],
  validate,
  changePassword
);

module.exports = router;
