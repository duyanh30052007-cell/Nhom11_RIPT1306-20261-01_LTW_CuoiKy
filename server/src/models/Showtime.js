const mongoose = require('mongoose');

const showtimeSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: [true, 'Phim là bắt buộc'],
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: [true, 'Phòng chiếu là bắt buộc'],
    },
    startTime: {
      type: Date,
      required: [true, 'Thời gian bắt đầu là bắt buộc'],
    },
    endTime: {
      type: Date,
      required: [true, 'Thời gian kết thúc là bắt buộc'],
    },
    bookedSeats: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

showtimeSchema.index({ room: 1, startTime: 1, endTime: 1 });

module.exports = mongoose.model('Showtime', showtimeSchema);
