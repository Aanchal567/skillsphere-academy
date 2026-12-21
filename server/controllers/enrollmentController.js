const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { progressPercent, allLessonIds } = require('../utils/courseView');

// GET /api/enrollments/mine  -> the student's purchased courses with progress
exports.myEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({ user: req.user._id })
    .populate('course', 'title slug thumbnail category level duration instructor lessonCount isPublished')
    .sort({ createdAt: -1 })
    .lean();

  const items = enrollments
    .filter((e) => e.course) // course may have been removed
    .map((e) => ({
      _id: e._id,
      course: e.course,
      enrolledAt: e.createdAt,
      completedLessons: e.completedLessons.length,
      progress: progressPercent(e.completedLessons.length, e.course.lessonCount),
      lastLesson: e.lastLesson,
    }));

  res.json({ success: true, count: items.length, enrollments: items });
});

// GET /api/enrollments/:courseId/content -> full course (videos + notes) for enrolled students
exports.getCourseContent = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const enrollment = await Enrollment.findOne({ user: req.user._id, course: courseId });
  if (!enrollment && req.user.role !== 'admin') {
    throw new ApiError(403, 'Please enroll in this course to access the lessons.');
  }
  const course = await Course.findById(courseId);
  if (!course) throw new ApiError(404, 'Course not found');

  const completed = enrollment ? enrollment.completedLessons.map(String) : [];
  res.json({
    success: true,
    course,
    progress: {
      completedLessons: completed,
      percent: progressPercent(completed.length, course.lessonCount),
      lastLesson: enrollment?.lastLesson || null,
    },
  });
});

// POST /api/enrollments/:courseId/lessons/:lessonId   body: { completed: boolean }
exports.setLessonProgress = asyncHandler(async (req, res) => {
  const { courseId, lessonId } = req.params;
  const completed = req.body.completed !== false;

  const enrollment = await Enrollment.findOne({ user: req.user._id, course: courseId });
  if (!enrollment) throw new ApiError(403, 'You are not enrolled in this course.');

  const course = await Course.findById(courseId);
  if (!course) throw new ApiError(404, 'Course not found');
  const ids = allLessonIds(course);
  if (!ids.includes(lessonId)) throw new ApiError(404, 'Lesson not found in this course');

  const set = new Set(enrollment.completedLessons.map(String));
  if (completed) set.add(lessonId);
  else set.delete(lessonId);

  // keep only lessons that still exist in the course
  enrollment.completedLessons = [...set].filter((id) => ids.includes(id));
  enrollment.lastLesson = lessonId;
  enrollment.completedAt =
    ids.length && enrollment.completedLessons.length >= ids.length ? new Date() : undefined;
  await enrollment.save();

  res.json({
    success: true,
    progress: {
      completedLessons: enrollment.completedLessons.map(String),
      percent: progressPercent(enrollment.completedLessons.length, course.lessonCount),
      lastLesson: lessonId,
    },
  });
});
