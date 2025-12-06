const express = require('express');
const profileController = require('../controllers/profileController');

const router = express.Router();

router.get('/', profileController.showProfile);
router.get('/edit', profileController.showEditProfile);
router.post('/edit', profileController.updateProfile);
router.get('/:id', profileController.showUserProfile);

module.exports = router;
