const express = require('express');
const postController = require('../controllers/postController');
const auth = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');
const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png|gif/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only image files are allowed!'));
    }
});

router.get('/', auth, postController.listPosts);
router.get('/create', auth, postController.showCreateForm);
router.post('/', auth, upload.single('image'), postController.createPost);
router.get('/:id', auth, postController.showPost);
router.get('/edit/:id', auth, postController.showEditForm);
router.post('/edit/:id', auth, upload.single('image'), postController.updatePost);
router.post('/delete/:id', auth, postController.deletePost);

module.exports = router
