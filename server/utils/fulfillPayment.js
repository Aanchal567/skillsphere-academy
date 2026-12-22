const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

// Marks a payment as paid and enrolls the student. Safe to call more than once
// (the browser verify call and the Razorpay webhook may both arrive).
module.exports = async function fulfillPayment(payment, { paymentId, signature } = {}) {
  if (payment.status !== 'paid') {
    payment.status = 'paid';
    payment.paidAt = new Date();
    if (paymentId) payment.razorpayPaymentId = paymentId;
    if (signature) payment.razorpaySignature = signature;
    await payment.save();
  }

  try {
    const result = await Enrollment.updateOne(
      { user: payment.user, course: payment.course },
      {
        $setOnInsert: {
          user: payment.user,
          course: payment.course,
          payment: payment._id,
          amountPaid: payment.amount / 100,
        },
      },
      { upsert: true }
    );

    if (result.upsertedCount > 0) {
      await Course.updateOne({ _id: payment.course }, { $inc: { enrolledCount: 1 } });
    }
  } catch (err) {
    // Concurrent /verify and /webhook calls can race on the unique { user, course } index
    if (err.code !== 11000) throw err;
  }

  return Enrollment.findOne({ user: payment.user, course: payment.course });
};
