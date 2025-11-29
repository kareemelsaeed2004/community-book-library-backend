const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  updateUserProfile,
  getUserBooks,
  getUserFavorites
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.get('/:id', getUserProfile);
router.put('/:id', protect, updateUserProfile);
router.get('/:id/books', getUserBooks);
router.get('/:id/favorites', getUserFavorites);

module.exports = router;
