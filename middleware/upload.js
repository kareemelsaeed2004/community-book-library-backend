const multer = require('multer');
const path = require('path');

// Storage Configuration
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    if (file.fieldname === 'coverImage') {
      cb(null, 'uploads/covers/');
    } else if (file.fieldname === 'pdfFile') {
      cb(null, 'uploads/pdfs/');
    } else {
      cb(null, 'uploads/covers/');
    }
  },
  filename: function(req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    
    if (file.fieldname === 'coverImage') {
      cb(null, 'cover-' + uniqueSuffix + ext);
    } else if (file.fieldname === 'pdfFile') {
      cb(null, 'pdf-' + uniqueSuffix + ext);
    } else {
      cb(null, 'file-' + uniqueSuffix + ext);
    }
  }
});

// File Filter
const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'coverImage') {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('يجب أن يكون الملف صورة'), false);
    }
  } else if (file.fieldname === 'pdfFile') {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('يجب أن يكون الملف PDF'), false);
    }
  } else {
    cb(null, true);
  }
};

// Upload Configuration
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 }
}).fields([
  { name: 'coverImage', maxCount: 1 },
  { name: 'pdfFile', maxCount: 1 }
]);

module.exports = upload;
