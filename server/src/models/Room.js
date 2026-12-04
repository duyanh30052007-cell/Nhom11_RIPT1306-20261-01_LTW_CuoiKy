const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tên phòng chiếu là bắt buộc'],
      unique: true,
      trim: true,
    },
    rows: {
      type: Number,
      required: [true, 'Số hàng ghế là bắt buộc'],
      min: [3, 'Tối thiểu 3 hàng ghế'],
      max: [15, 'Tối đa 15 hàng ghế'],
    },
    cols: {
      type: Number,
      required: [true, 'Số ghế mỗi hàng là bắt buộc'],
      min: [4, 'Tối thiểu 4 ghế mỗi hàng'],
      max: [18, 'Tối đa 18 ghế mỗi hàng'],
    },
    vipRows: {
      type: [String],
      default: [],
    },
    basePrice: {
      type: Number,
      required: [true, 'Giá ghế thường là bắt buộc'],
      min: [20000, 'Giá vé tối thiểu 20.000đ'],
    },
    vipPrice: {
      type: Number,
      required: [true, 'Giá ghế VIP là bắt buộc'],
      min: [30000, 'Giá ghế VIP tối thiểu 30.000đ'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
