const express = require('express');
const categoryController = require('../controllers/categoryController');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/create', auth, categoryController.showCreateForm);
router.post('/create', auth, categoryController.createCategory);
router.get('/edit/:id', auth, categoryController.showEditForm);
router.post('/edit/:id', auth, categoryController.updateCategory);
router.post('/delete/:id', auth, categoryController.deleteCategory);
router.get('/:id', categoryController.showCategoryPosts);

module.exports = router;
