const router = require('express').Router();
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const { protect, authorize } = require('../middleware/auth');
const admin = require('../controllers/adminController');

router.use(protect, authorize('admin'));

const idParam = [param('id').isMongoId().withMessage('Invalid id')];

const isHttpUrl = (v) => {
  if (typeof v !== 'string') return false;
  try {
    const u = new URL(v.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};

const courseRules = (isCreate) => {
  const opt = (chain) => (isCreate ? chain : chain.optional());
  return [
    opt(body('title').trim().isLength({ min: 3, max: 140 })).withMessage('Title must be 3-140 characters'),
    opt(body('shortDescription').trim().isLength({ min: 10, max: 260 })).withMessage('Short description must be 10-260 characters'),
    opt(body('description').trim().notEmpty()).withMessage('Description is required'),
    opt(body('category').trim().notEmpty()).withMessage('Category is required'),
    body('level').optional().isIn(['Beginner', 'Intermediate', 'Advanced']).withMessage('Invalid level'),
    opt(body('price').isFloat({ min: 0 })).withMessage('Price must be 0 or more'),
    body('originalPrice').optional({ values: 'falsy' }).isFloat({ min: 0 }).withMessage('Original price must be 0 or more'),
    opt(body('instructor.name').trim().notEmpty()).withMessage('Instructor name is required'),
    body('learnOutcomes').optional().isArray().withMessage('learnOutcomes must be a list'),
    body('requirements').optional().isArray().withMessage('requirements must be a list'),
    body('modules').optional().isArray().withMessage('modules must be a list'),
    body('modules.*.title').optional().trim().notEmpty().withMessage('Every module needs a title'),
    body('modules.*.lessons.*.title').optional().trim().notEmpty().withMessage('Every lesson needs a title'),
    body('liveClasses').optional().isArray().withMessage('liveClasses must be a list'),
    body('liveClasses.*.title').trim().notEmpty().withMessage('Every live class needs a title'),
    body('liveClasses.*.startsAt').isISO8601().withMessage('Every live class needs a valid start date and time'),
    body('liveClasses.*.durationMinutes').optional().isInt({ min: 1, max: 600 }).withMessage('Duration must be 1-600 minutes'),
    body('liveClasses.*.joinUrl').trim().custom((v) => isHttpUrl(v)).withMessage('Join URL must be a valid http(s) URL'),
    body('liveClasses.*.recordingUrl').optional({ values: 'falsy' }).trim().custom((v) => isHttpUrl(v)).withMessage('Recording URL must be a valid http(s) URL'),
    body('rating').optional().isFloat({ min: 0, max: 5 }).withMessage('Rating must be between 0 and 5'),
    body('isPublished').optional().isBoolean().withMessage('isPublished must be true/false'),
  ];
};

// dashboard
router.get('/stats', admin.getStats);
router.get('/payments', admin.listPayments);
router.get('/messages', admin.listMessages);

// courses
router.get('/courses', admin.listCourses);
router.post('/courses', courseRules(true), validate, admin.createCourse);
router.get('/courses/:id', idParam, validate, admin.getCourse);
router.put('/courses/:id', idParam, courseRules(false), validate, admin.updateCourse);
router.delete('/courses/:id', idParam, validate, admin.deleteCourse);
router.post('/upload', upload.single('image'), admin.uploadImage);

// students
router.get('/students', admin.listStudents);
router.put('/students/:id', idParam, validate, admin.updateStudent);
router.delete('/students/:id', idParam, validate, admin.deleteStudent);

// enrollments
router.get('/enrollments', admin.listEnrollments);

module.exports = router;
