const mongoose = require('mongoose');

const bookedSeatSchema = new mongoose.Schema(
  {
    seatCode: { type: String, required: true },
    type: { type: String, enum: ['standard', 'vip'], required: true },
    price: { type: Number, required: true },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    showtime: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Showtime',
      required: true,
    },
    seats: {
      type: [bookedSeatSchema],
      required: true,
      validate: {
        validator: (arr) => arr.length >= 1 && arr.length <= 8,
        message: 'Mỗi lần đặt chỉ được chọn từ 1 đến 8 ghế',
      },
    },
    promoCode: {
      type: String,
      default: '',
    },
    discountAmount: {
      type: Number,
      default: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
