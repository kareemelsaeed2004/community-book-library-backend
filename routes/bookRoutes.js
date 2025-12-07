const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', bookController.getAllBooks);
router.get('/:id', bookController.getBook);

router.post('/', protect, upload.fields([
  { name: 'coverImage', maxCount: 1 },
  { name: 'pdfFile', maxCount: 1 }
]), bookController.createBook);

router.put('/:id', protect, upload.fields([
  { name: 'coverImage', maxCount: 1 },
  { name: 'pdfFile', maxCount: 1 }
]), bookController.updateBook);

router.delete('/:id', protect, bookController.deleteBook);
router.put('/:id/download', bookController.downloadBook);
router.put('/:id/favorite', protect, bookController.toggleFavorite);
router.post('/:id/rate', protect, bookController.rateBook);

module.exports = router;
