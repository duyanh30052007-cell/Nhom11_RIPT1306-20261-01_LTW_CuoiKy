const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Tên phim là bắt buộc'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Mô tả phim là bắt buộc'],
    },
    genre: {
      type: [String],
      required: [true, 'Thể loại phim là bắt buộc'],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Phim phải có ít nhất 1 thể loại',
      },
    },
    duration: {
      type: Number,
      required: [true, 'Thời lượng phim (phút) là bắt buộc'],
      min: [30, 'Thời lượng tối thiểu 30 phút'],
    },
    releaseDate: {
      type: Date,
      required: [true, 'Ngày khởi chiếu là bắt buộc'],
    },
    status: {
      type: String,
      enum: ['now_showing', 'coming_soon'],
      default: 'now_showing',
    },
    posterUrl: {
      type: String,
      required: [true, 'URL poster là bắt buộc'],
    },
    trailerUrl: {
      type: String,
      default: '',
    },
    director: {
      type: String,
      default: 'Đang cập nhật',
    },
    cast: {
      type: [String],
      default: [],
    },
    ageRating: {
      type: String,
      enum: ['P', 'K', 'T13', 'T16', 'T18'],
      default: 'T13',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Movie', movieSchema);
