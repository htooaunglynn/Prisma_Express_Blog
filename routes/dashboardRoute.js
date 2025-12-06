const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', auth, dashboardController.showDashboard);
router.get('/categories', auth, dashboardController.showCategories);
router.get('/posts', auth, dashboardController.showPosts);
router.get('/users', auth, dashboardController.showUsers);

module.exports = router;
