const router = require('express').Router();
const { param } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const {
  myEnrollments,
  getCourseContent,
  setLessonProgress,
} = require('../controllers/enrollmentController');

router.use(protect);

router.get('/mine', myEnrollments);
router.get('/:courseId/content', [param('courseId').isMongoId().withMessage('Invalid course id')], validate, getCourseContent);
router.post(
  '/:courseId/lessons/:lessonId',
  [
    param('courseId').isMongoId().withMessage('Invalid course id'),
    param('lessonId').isMongoId().withMessage('Invalid lesson id'),
  ],
  validate,
  setLessonProgress
);

module.exports = router;
