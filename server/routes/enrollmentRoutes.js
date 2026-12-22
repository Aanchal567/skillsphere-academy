const router = require('express').Router();
const { param } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { myEnrollments, getCourseContent } = require('../controllers/enrollmentController');

router.use(protect);

router.get('/mine', myEnrollments);
router.get('/:courseId/content', [param('courseId').isMongoId().withMessage('Invalid course id')], validate, getCourseContent);

module.exports = router;
