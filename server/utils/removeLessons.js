/**
 * One-off migration script to remove legacy recorded-lesson fields from existing MongoDB documents.
 * Usage (from skillsphere-academy/server):
 *   node utils/removeLessons.js
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/db');

const run = async () => {
  await connectDB();

  const [coursesRes, enrollmentsRes] = await Promise.all([
    mongoose.connection
      .collection('courses')
      .updateMany({}, { $unset: { modules: '', lessonCount: '' } }),
    mongoose.connection
      .collection('enrollments')
      .updateMany({}, { $unset: { completedLessons: '', lastLesson: '', completedAt: '', progress: '' } }),
  ]);

  console.log(`Courses updated: ${coursesRes.modifiedCount}`);
  console.log(`Enrollments updated: ${enrollmentsRes.modifiedCount}`);
};

run()
  .catch((err) => {
    console.error('Migration failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
