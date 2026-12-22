const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { toPublicCourse } = require('../utils/courseView');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORTS = {
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  popular: { enrolledCount: -1, createdAt: -1 },
  rating: { rating: -1 },
  newest: { createdAt: -1 },
};

// GET /api/courses?search=&category=&level=&sort=&limit=
exports.listCourses = asyncHandler(async (req, res) => {
  const { search, category, level, sort, limit } = req.query;
  const filter = { isPublished: true };

  if (category && category !== 'All') filter.category = category;
  if (level && level !== 'All') filter.level = level;
  if (search && search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: rx }, { shortDescription: rx }, { 'instructor.name': rx }, { category: rx }];
  }

  let query = Course.find(filter).select('-modules -description -liveClasses.joinUrl -liveClasses.recordingUrl').sort(SORTS[sort] || SORTS.newest);
  const n = parseInt(limit, 10);
  if (n > 0) query = query.limit(Math.min(n, 50));

  const courses = (await query.lean()).map(toPublicCourse);
  res.json({ success: true, count: courses.length, courses });
});

// GET /api/courses/categories
exports.listCategories = asyncHandler(async (req, res) => {
  const categories = await Course.aggregate([
    { $match: { isPublished: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
  res.json({ success: true, categories: categories.map((c) => ({ name: c._id, count: c.count })) });
});

// GET /api/courses/:idOrSlug   (public; join/recording URLs are stripped)
exports.getCourse = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const isObjectId = /^[a-f\d]{24}$/i.test(idOrSlug);
  const course = await Course.findOne(
    isObjectId ? { _id: idOrSlug } : { slug: idOrSlug }
  );

  const isAdmin = req.user && req.user.role === 'admin';
  if (!course || (!course.isPublished && !isAdmin)) throw new ApiError(404, 'Course not found');

  let enrolled = false;
  if (req.user) {
    enrolled = !!(await Enrollment.exists({ user: req.user._id, course: course._id }));
  }

  res.json({ success: true, course: toPublicCourse(course), enrolled });
});
