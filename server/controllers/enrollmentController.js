const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { toPublicCourse, getNextClass } = require('../utils/courseView');

// GET /api/enrollments/mine  -> the student's purchased courses with next upcoming class
exports.myEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({ user: req.user._id })
    .populate('course', 'title slug thumbnail category level duration instructor liveClasses isPublished')
    .sort({ createdAt: -1 })
    .lean();

  const items = enrollments
    .filter((e) => e.course) // course may have been removed
    .map((e) => ({
      _id: e._id,
      course: toPublicCourse(e.course),
      enrolledAt: e.createdAt,
      nextClass: getNextClass(e.course.liveClasses),
    }));

  res.json({ success: true, count: items.length, enrollments: items });
});

// GET /api/enrollments/:courseId/content -> full course (liveClasses incl. joinUrl/recordingUrl) for enrolled students
exports.getCourseContent = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const enrollment = await Enrollment.findOne({ user: req.user._id, course: courseId });
  if (!enrollment && req.user.role !== 'admin') {
    throw new ApiError(403, 'Please enroll in this course to access the live classes.');
  }
  const course = await Course.findById(courseId);
  if (!course) throw new ApiError(404, 'Course not found');

  res.json({
    success: true,
    course,
  });
});
