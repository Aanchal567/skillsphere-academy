const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { getConfig, createOrder, verifyPayment, myPayments } = require('../controllers/paymentController');

// NOTE: the Razorpay webhook is mounted in server.js because it needs the raw request body.

router.get('/config', getConfig);

router.post(
  '/create-order',
  protect,
  [body('courseId').isMongoId().withMessage('Invalid course id')],
  validate,
  createOrder
);

router.post(
  '/verify',
  protect,
  [
    body('razorpay_order_id').isString().notEmpty().withMessage('Order id is required'),
    body('razorpay_payment_id').isString().notEmpty().withMessage('Payment id is required'),
    body('razorpay_signature').isString().notEmpty().withMessage('Signature is required'),
  ],
  validate,
  verifyPayment
);

router.get('/mine', protect, myPayments);

module.exports = router;
