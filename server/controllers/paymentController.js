const crypto = require('crypto');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Payment = require('../models/Payment');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const fulfillPayment = require('../utils/fulfillPayment');
const { getRazorpay, isRazorpayConfigured } = require('../config/razorpay');

const safeEqual = (a, b) => {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
};

// GET /api/payments/config -> lets the UI know if checkout is available (only the PUBLIC key id)
exports.getConfig = (req, res) => {
  const enabled = isRazorpayConfigured();
  const keyId = enabled ? process.env.RAZORPAY_KEY_ID.trim() : null;
  res.json({
    success: true,
    enabled,
    keyId,
    currency: 'INR',
    testMode: enabled ? keyId.startsWith('rzp_test_') : null,
  });
};

// POST /api/payments/create-order   body: { courseId }
// The price is ALWAYS read from the database, never from the client.
exports.createOrder = asyncHandler(async (req, res) => {
  const { courseId } = req.body;
  const course = await Course.findOne({ _id: courseId, isPublished: true });
  if (!course) throw new ApiError(404, 'Course not found');

  const already = await Enrollment.exists({ user: req.user._id, course: course._id });
  if (already) throw new ApiError(409, 'You are already enrolled in this course.');

  // Genuinely free course -> enroll directly, no payment involved.
  if (course.price === 0) {
    const enrollment = await Enrollment.create({ user: req.user._id, course: course._id, amountPaid: 0 });
    await Course.updateOne({ _id: course._id }, { $inc: { enrolledCount: 1 } });
    return res.status(201).json({ success: true, free: true, enrollment });
  }

  const razorpay = getRazorpay();
  if (!razorpay) {
    throw new ApiError(
      503,
      'Online payments are not configured yet. Please add Razorpay keys on the server.'
    );
  }

  const amount = Math.round(course.price * 100); // paise
  let order;
  try {
    order = await razorpay.orders.create({
      amount,
      currency: 'INR',
      receipt: `rc_${crypto.randomBytes(8).toString('hex')}`,
      notes: { courseId: String(course._id), userId: String(req.user._id) },
    });
  } catch (e) {
    console.error('Razorpay order error:', e?.error || e);
    throw new ApiError(502, 'Could not create the payment order. Please try again.');
  }

  await Payment.create({
    user: req.user._id,
    course: course._id,
    razorpayOrderId: order.id,
    amount,
    currency: 'INR',
    status: 'created',
  });

  res.status(201).json({
    success: true,
    order: { id: order.id, amount: order.amount, currency: order.currency },
    keyId: process.env.RAZORPAY_KEY_ID.trim(),
    course: { _id: course._id, title: course.title },
    user: { name: req.user.name, email: req.user.email, phone: req.user.phone },
  });
});

// POST /api/payments/verify   body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
// The student is enrolled ONLY if the signature is valid.
exports.verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body;

  if (!isRazorpayConfigured()) throw new ApiError(503, 'Online payments are not configured.');

  const payment = await Payment.findOne({ razorpayOrderId: orderId, user: req.user._id });
  if (!payment) throw new ApiError(404, 'Payment order not found');

  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET.trim())
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  if (!safeEqual(expected, signature)) {
    if (payment.status !== 'paid') {
      payment.status = 'failed';
      await payment.save();
    }
    throw new ApiError(400, 'Payment verification failed. You have not been charged for enrollment.');
  }

  const enrollment = await fulfillPayment(payment, { paymentId, signature });
  res.json({ success: true, message: 'Payment verified. You are now enrolled!', enrollment });
});

// POST /api/payments/webhook   (raw body; configured in Razorpay Dashboard)
// Safety net for when the student closes the tab after paying but before /verify runs.
exports.webhook = asyncHandler(async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!secret) return res.status(503).json({ success: false, message: 'Webhook not configured' });

  const signature = req.headers['x-razorpay-signature'];
  if (!signature || !Buffer.isBuffer(req.body)) {
    return res.status(400).json({ success: false, message: 'Invalid signature or body' });
  }

  const expected = crypto.createHmac('sha256', secret).update(req.body).digest('hex');
  if (!safeEqual(expected, signature)) {
    return res.status(400).json({ success: false, message: 'Invalid signature' });
  }

  let event;
  try {
    event = JSON.parse(req.body.toString('utf8'));
  } catch {
    return res.status(400).json({ success: false, message: 'Invalid JSON payload' });
  }

  if (event.event === 'payment.captured' || event.event === 'order.paid') {
    const entity = event.payload?.payment?.entity;
    if (entity?.order_id) {
      const payment = await Payment.findOne({ razorpayOrderId: entity.order_id });
      if (payment && payment.amount === entity.amount) {
        await fulfillPayment(payment, { paymentId: entity.id });
      }
    }
  }
  res.json({ success: true });
});

// GET /api/payments/mine -> the student's payment history
exports.myPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ user: req.user._id, status: 'paid' })
    .populate('course', 'title slug')
    .sort({ paidAt: -1 })
    .lean();
  res.json({ success: true, payments });
});
