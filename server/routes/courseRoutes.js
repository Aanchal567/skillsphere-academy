const router = require('express').Router();
const { optionalAuth } = require('../middleware/auth');
const { listCourses, listCategories, getCourse } = require('../controllers/courseController');

router.get('/', listCourses);
router.get('/categories', listCategories);
router.get('/:idOrSlug', optionalAuth, getCourse);

module.exports = router;
