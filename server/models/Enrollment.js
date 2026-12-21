const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    amountPaid: { type: Number, default: 0 }, // INR (rupees)
    completedLessons: [{ type: mongoose.Schema.Types.ObjectId }],
    lastLesson: { type: mongoose.Schema.Types.ObjectId },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

// A student can only be enrolled once in a course.
enrollmentSchema.index({ user: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Enrollment', enrollmentSchema);
