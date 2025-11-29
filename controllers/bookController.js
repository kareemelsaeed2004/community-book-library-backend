const Book = require('../models/Book');
const Rating = require('../models/Rating');
const User = require('../models/User');

exports.getAllBooks = async (req, res) => {
  try {
    const { search, tags, sortBy, category } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } }
      ];
    }

    if (category && category !== 'الكل') {
      query.category = category;
    }

    if (tags) {
      const tagArray = tags.split(',').map(tag => tag.trim());
      query.tags = { $in: tagArray };
    }

    let sortOption = { createdAt: -1 };
    if (sortBy === 'downloads') sortOption = { downloadCount: -1 };
    else if (sortBy === 'rating') sortOption = { averageRating: -1 };

    const books = await Book.find(query)
      .populate('uploadedBy', 'name email')
      .sort(sortOption);

    res.status(200).json({ success: true, count: books.length, books });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate('uploadedBy', 'name email');

    if (!book) {
      return res.status(404).json({ success: false, message: 'الكتاب غير موجود' });
    }

    res.status(200).json({ success: true, book });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createBook = async (req, res) => {
  try {
    const { title, author, description, category, tags } = req.body;

    console.log('📥 Request Body:', req.body);
    console.log('📎 Files:', req.files);

    if (!title || !author || !description || !category) {
      return res.status(400).json({ success: false, message: 'من فضلك املأ جميع الحقول' });
    }

    const coverImage = req.files && req.files.coverImage 
      ? `/uploads/covers/${req.files.coverImage[0].filename}` 
      : '/uploads/covers/default-cover.jpg';

    const pdfUrl = req.files && req.files.pdfFile
      ? `/uploads/pdfs/${req.files.pdfFile[0].filename}`
      : '';

    console.log('📸 Cover Image:', coverImage);
    console.log('📄 PDF URL:', pdfUrl);

    const book = await Book.create({
      title,
      author,
      description,
      category,
      coverImage,
      pdfUrl,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      uploadedBy: req.user.id
    });

    console.log('✅ Book created:', book._id);

    res.status(201).json({ success: true, message: 'تم إضافة الكتاب بنجاح', book });
  } catch (error) {
    console.error('❌ Create Book Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateBook = async (req, res) => {
  try {
    let book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ success: false, message: 'الكتاب غير موجود' });
    }

    if (book.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'ليس لديك صلاحية' });
    }

    const { title, author, description, category, tags } = req.body;

    console.log('📥 Update Body:', req.body);
    console.log('📎 Update Files:', req.files);

    if (title) book.title = title;
    if (author) book.author = author;
    if (description) book.description = description;
    if (category) book.category = category;
    if (tags) book.tags = tags.split(',').map(tag => tag.trim());
    
    if (req.files && req.files.coverImage) {
      book.coverImage = `/uploads/covers/${req.files.coverImage[0].filename}`;
      console.log('📸 New Cover:', book.coverImage);
    }
    
    if (req.files && req.files.pdfFile) {
      book.pdfUrl = `/uploads/pdfs/${req.files.pdfFile[0].filename}`;
      console.log('📄 New PDF:', book.pdfUrl);
    }

    book = await book.save();

    console.log('✅ Book updated:', book._id);

    res.status(200).json({ success: true, message: 'تم التحديث', book });
  } catch (error) {
    console.error('❌ Update Book Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ success: false, message: 'الكتاب غير موجود' });
    }

    if (book.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'ليس لديك صلاحية' });
    }

    await Book.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: 'تم الحذف' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.downloadBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloadCount: 1 } },
      { new: true }
    );

    res.status(200).json({ success: true, downloadCount: book.downloadCount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.toggleFavorite = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const bookId = req.params.id;

    const index = user.favorites.indexOf(bookId);
    if (index > -1) {
      user.favorites.splice(index, 1);
    } else {
      user.favorites.push(bookId);
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: index > -1 ? 'تم الحذف من المفضلة' : 'تم الإضافة للمفضلة',
      isFavorite: index === -1
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.rateBook = async (req, res) => {
  try {
    const { rating } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'التقييم بين 1 و 5' });
    }

    let userRating = await Rating.findOne({
      user: req.user.id,
      book: req.params.id
    });

    if (userRating) {
      userRating.rating = rating;
      await userRating.save();
    } else {
      userRating = await Rating.create({
        user: req.user.id,
        book: req.params.id,
        rating
      });
    }

    res.status(200).json({ success: true, rating: userRating });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
