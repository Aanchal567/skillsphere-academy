const Course = require('../models/Course');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
const Payment = require('../models/Payment');
const Message = require('../models/Message');
const Subscriber = require('../models/Subscriber');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const COURSE_FIELDS = [
  'title', 'shortDescription', 'description', 'category', 'level', 'price', 'originalPrice',
  'thumbnail', 'duration', 'language', 'instructor', 'learnOutcomes', 'requirements',
  'liveClasses', 'rating', 'ratingCount', 'isDemoRating', 'isPublished',
];

const pickCourseFields = (body) => {
  const data = {};
  COURSE_FIELDS.forEach((k) => {
    if (body[k] !== undefined) data[k] = body[k];
  });
  // strip empty strings from list fields
  ['learnOutcomes', 'requirements'].forEach((k) => {
    if (Array.isArray(data[k])) data[k] = data[k].map((s) => String(s).trim()).filter(Boolean);
  });
  if (Array.isArray(data.liveClasses)) {
    data.liveClasses = data.liveClasses.map((lc) => ({
      ...(lc._id ? { _id: lc._id } : {}),
      title: String(lc.title || '').trim(),
      description: String(lc.description || '').trim(),
      startsAt: lc.startsAt,
      durationMinutes: Number(lc.durationMinutes) || 60,
      platform: ['Google Meet', 'Zoom', 'Other'].includes(lc.platform) ? lc.platform : 'Google Meet',
      joinUrl: String(lc.joinUrl || '').trim(),
      recordingUrl: String(lc.recordingUrl || '').trim(),
      notes: String(lc.notes || '').trim(),
    }));
  }
  return data;
};

/* ------------------------------ Dashboard ------------------------------ */

// GET /api/admin/stats
exports.getStats = asyncHandler(async (req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [totalStudents, totalCourses, publishedCourses, totalEnrollments, revenueAgg, byCourse, monthly, recent] =
    await Promise.all([
      User.countDocuments({ role: 'student' }),
      Course.countDocuments(),
      Course.countDocuments({ isPublished: true }),
      Enrollment.countDocuments(),
      Payment.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
      Payment.aggregate([
        { $match: { status: 'paid' } },
        { $group: { _id: '$course', revenue: { $sum: '$amount' }, sales: { $sum: 1 } } },
        { $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'course' } },
        { $unwind: '$course' },
        { $project: { _id: 0, courseId: '$_id', title: '$course.title', sales: 1, revenue: { $divide: ['$revenue', 100] } } },
        { $sort: { revenue: -1 } },
      ]),
      Payment.aggregate([
        { $match: { status: 'paid', paidAt: { $gte: sixMonthsAgo } } },
        { $group: { _id: { y: { $year: '$paidAt' }, m: { $month: '$paidAt' } }, revenue: { $sum: '$amount' }, sales: { $sum: 1 } } },
        { $sort: { '_id.y': 1, '_id.m': 1 } },
      ]),
      Enrollment.find().sort({ createdAt: -1 }).limit(6).populate('user', 'name email').populate('course', 'title').lean(),
    ]);

  // fill in months that had no sales so the chart has a continuous axis
  const months = [];
  for (let i = 0; i < 6; i += 1) {
    const d = new Date(sixMonthsAgo);
    d.setMonth(sixMonthsAgo.getMonth() + i);
    const found = monthly.find((x) => x._id.y === d.getFullYear() && x._id.m === d.getMonth() + 1);
    months.push({
      label: d.toLocaleString('en-IN', { month: 'short' }),
      revenue: found ? found.revenue / 100 : 0,
      sales: found ? found.sales : 0,
    });
  }

  res.json({
    success: true,
    stats: {
      totalStudents,
      totalCourses,
      publishedCourses,
      totalEnrollments,
      totalRevenue: (revenueAgg[0]?.total || 0) / 100,
      totalSales: revenueAgg[0]?.count || 0,
      revenueByCourse: byCourse,
      monthly: months,
      recentEnrollments: recent.filter((r) => r.user && r.course),
    },
  });
});

/* ------------------------------- Courses ------------------------------- */

// GET /api/admin/courses
exports.listCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find().select('-description').sort({ createdAt: -1 }).lean();
  res.json({ success: true, count: courses.length, courses });
});

// GET /api/admin/courses/:id  (full document incl. live classes, for the edit form)
exports.getCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError(404, 'Course not found');
  res.json({ success: true, course });
});

// POST /api/admin/courses
exports.createCourse = asyncHandler(async (req, res) => {
  const course = await Course.create(pickCourseFields(req.body));
  res.status(201).json({ success: true, message: 'Course created', course });
});

// PUT /api/admin/courses/:id
exports.updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError(404, 'Course not found');
  course.set(pickCourseFields(req.body));
  await course.save(); // save() so slug hook runs
  res.json({ success: true, message: 'Course updated', course });
});

// DELETE /api/admin/courses/:id
exports.deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError(404, 'Course not found');

  const enrolled = await Enrollment.countDocuments({ course: course._id });
  if (enrolled > 0) {
    throw new ApiError(
      409,
      `This course has ${enrolled} enrolled student(s) and cannot be deleted. Unpublish it instead.`
    );
  }
  await course.deleteOne();
  res.json({ success: true, message: 'Course deleted' });
});

// POST /api/admin/upload  (multipart field: "image")
exports.uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Please choose an image to upload');
  res.status(201).json({ success: true, url: `/uploads/${req.file.filename}` });
});

/* ---------------------------- Live Classes ----------------------------- */

const normalizeClass = (lc) => ({
  title: String(lc.title || '').trim(),
  description: String(lc.description || '').trim(),
  startsAt: new Date(lc.startsAt),
  durationMinutes: Number(lc.durationMinutes),
  platform: ['Google Meet', 'Zoom', 'Other'].includes(lc.platform) ? lc.platform : 'Google Meet',
  joinUrl: String(lc.joinUrl || '').trim(),
  recordingUrl: String(lc.recordingUrl || '').trim(),
  notes: String(lc.notes || '').trim(),
});

const sortLiveClasses = (liveClasses = []) => {
  const now = Date.now();
  const upcoming = liveClasses
    .filter((lc) => new Date(lc.startsAt).getTime() + (lc.durationMinutes || 60) * 60000 >= now)
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  const past = liveClasses
    .filter((lc) => new Date(lc.startsAt).getTime() + (lc.durationMinutes || 60) * 60000 < now)
    .sort((a, b) => new Date(b.startsAt) - new Date(a.startsAt));
  return [...upcoming, ...past];
};

// GET /api/admin/courses/:id/classes
exports.listLiveClasses = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).select('title liveClasses');
  if (!course) throw new ApiError(404, 'Course not found');
  res.json({ success: true, classes: sortLiveClasses(course.liveClasses) });
});

// POST /api/admin/courses/:id/classes   body: single class or { classes: [...] }
exports.createLiveClasses = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError(404, 'Course not found');

  const items = Array.isArray(req.body.classes) ? req.body.classes : [req.body];
  if (items.length === 0) throw new ApiError(400, 'At least one live class is required');

  items.forEach((item) => course.liveClasses.push(normalizeClass(item)));
  await course.save();

  res.status(201).json({
    success: true,
    message: items.length > 1 ? `${items.length} live classes added` : 'Live class added',
    classes: sortLiveClasses(course.liveClasses),
  });
});

// PUT /api/admin/courses/:id/classes/:classId
exports.updateLiveClass = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError(404, 'Course not found');

  const lc = course.liveClasses.id(req.params.classId);
  if (!lc) throw new ApiError(404, 'Live class not found');

  lc.set(normalizeClass(req.body));
  await course.save();

  res.json({
    success: true,
    message: 'Live class updated',
    classes: sortLiveClasses(course.liveClasses),
  });
});

// DELETE /api/admin/courses/:id/classes/:classId
exports.deleteLiveClass = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError(404, 'Course not found');

  const lc = course.liveClasses.id(req.params.classId);
  if (!lc) throw new ApiError(404, 'Live class not found');

  course.liveClasses.pull(req.params.classId);
  await course.save();

  res.json({
    success: true,
    message: 'Live class deleted',
    classes: sortLiveClasses(course.liveClasses),
  });
});

/* ------------------------------- Students ------------------------------ */

// GET /api/admin/students?search=
exports.listStudents = asyncHandler(async (req, res) => {
  const filter = { role: 'student' };
  if (req.query.search && req.query.search.trim()) {
    const rx = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const students = await User.find(filter).sort({ createdAt: -1 }).lean();
  const counts = await Enrollment.aggregate([{ $group: { _id: '$user', n: { $sum: 1 } } }]);
  const map = new Map(counts.map((c) => [String(c._id), c.n]));
  res.json({
    success: true,
    count: students.length,
    students: students.map(({ password, ...s }) => ({ ...s, enrollmentCount: map.get(String(s._id)) || 0 })), // eslint-disable-line no-unused-vars
  });
});

// PUT /api/admin/students/:id   body: { isActive?, name? }
exports.updateStudent = asyncHandler(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: 'student' });
  if (!user) throw new ApiError(404, 'Student not found');
  if (req.body.isActive !== undefined) user.isActive = !!req.body.isActive;
  if (req.body.name) user.name = req.body.name;
  await user.save();
  res.json({ success: true, student: user.toSafeJSON() });
});

// DELETE /api/admin/students/:id
exports.deleteStudent = asyncHandler(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: 'student' });
  if (!user) throw new ApiError(404, 'Student not found');
  const enrollments = await Enrollment.find({ user: user._id }).select('course');
  await Enrollment.deleteMany({ user: user._id });
  // keep course counters accurate
  await Promise.all(enrollments.map((e) => Course.updateOne({ _id: e.course, enrolledCount: { $gt: 0 } }, { $inc: { enrolledCount: -1 } })));
  await user.deleteOne(); // Payment records are kept for accounting
  res.json({ success: true, message: 'Student deleted' });
});

/* ----------------------------- Enrollments ----------------------------- */

// GET /api/admin/enrollments?course=
exports.listEnrollments = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.course) filter.course = req.query.course;
  const enrollments = await Enrollment.find(filter)
    .sort({ createdAt: -1 })
    .limit(500)
    .populate('user', 'name email')
    .populate('course', 'title price')
    .lean();
  res.json({
    success: true,
    count: enrollments.length,
    enrollments: enrollments
      .filter((e) => e.user && e.course)
      .map((e) => ({
        _id: e._id,
        user: e.user,
        course: { _id: e.course._id, title: e.course.title },
        amountPaid: e.amountPaid,
        enrolledAt: e.createdAt,
      })),
  });
});

/* ------------------------- Sales & revenue report ---------------------- */

// GET /api/admin/payments
exports.listPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ status: 'paid' })
    .sort({ paidAt: -1 })
    .limit(500)
    .populate('user', 'name email')
    .populate('course', 'title')
    .lean();
  res.json({
    success: true,
    payments: payments.map((p) => ({ ...p, amount: p.amount / 100 })),
  });
});

/* ------------------------------ Inbox ---------------------------------- */

// GET /api/admin/messages
exports.listMessages = asyncHandler(async (req, res) => {
  const [messages, subscribers] = await Promise.all([
    Message.find().sort({ createdAt: -1 }).limit(200).lean(),
    Subscriber.countDocuments(),
  ]);
  res.json({ success: true, messages, subscribers });
});
