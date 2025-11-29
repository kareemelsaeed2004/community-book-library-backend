const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

ratingSchema.post('save', async function() {
  const Book = mongoose.model('Book');
  const ratings = await mongoose.model('Rating').find({ book: this.book });
  
  const avg = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;
  
  await Book.findByIdAndUpdate(this.book, {
    averageRating: avg,
    ratingsCount: ratings.length
  });
});

module.exports = mongoose.model('Rating', ratingSchema);
