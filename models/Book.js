const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  author: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: [
      'البرمجة',
      'التصميم',
      'الأعمال',
      'التسويق',
      'العلوم',
      'الرياضيات',
      'الهندسة',
      'اللغات',
      'التاريخ',
      'الأدب',
      'التنمية الذاتية',
      'الدين',
      'أخرى'
    ],
    default: 'أخرى'
  },
  coverImage: {
    type: String,
    default: '/uploads/covers/default-cover.jpg'
  },
  pdfUrl: {
    type: String
  },
  tags: [String],
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  downloadCount: {
    type: Number,
    default: 0
  },
  averageRating: {
    type: Number,
    default: 0
  },
  ratingsCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Book', bookSchema);
