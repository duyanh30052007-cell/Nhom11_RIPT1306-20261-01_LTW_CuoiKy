const Booking = require('../models/Booking');
const Showtime = require('../models/Showtime');

const PROMO_CODES = {
  GIAM20: { type: 'percent', value: 20, label: 'Giảm 20% tổng hóa đơn' },
  SINHVIEN: { type: 'fixed', value: 15000, label: 'Giảm 15.000đ ưu đãi HSSV' },
};

const generateBookingCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'CMX-';
  for (let i = 0; i < 6; i += 1) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// POST /api/bookings (Member) - Chống đặt trùng ghế trả về 409 Conflict
const createBooking = async (req, res, next) => {
  try {
    const { showtimeId, seats, promoCode } = req.body;

    if (!showtimeId || !Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng chọn suất chiếu và ít nhất 1 ghế.',
      });
    }

    if (seats.length > 8) {
      return res.status(400).json({
        success: false,
        message: 'Mỗi lần đặt chỉ được chọn tối đa 8 ghế.',
      });
    }

    const uniqueSeatCodes = [...new Set(seats.map((s) => String(s).trim().toUpperCase()))];
    if (uniqueSeatCodes.length !== seats.length) {
      return res.status(400).json({
        success: false,
        message: 'Danh sách ghế bị trùng lặp.',
      });
    }

    const showtime = await Showtime.findById(showtimeId)
      .populate('room')
      .populate('movie', 'title');

    if (!showtime) {
      return res.status(404).json({
        success: false,
        message: 'Suất chiếu không tồn tại.',
      });
    }

    if (new Date(showtime.startTime) <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Suất chiếu đã bắt đầu hoặc đã kết thúc, không thể đặt vé.',
      });
    }

    // Kiểm tra mã ghế hợp lệ theo cấu hình phòng
    const room = showtime.room;
    const validRows = Array.from({ length: room.rows }, (_, idx) => String.fromCharCode(65 + idx));
    const seatDetails = [];
    let subtotal = 0;

    for (const code of uniqueSeatCodes) {
      const rowLetter = code.charAt(0);
      const colNum = Number(code.slice(1));

      if (!validRows.includes(rowLetter) || Number.isNaN(colNum) || colNum < 1 || colNum > room.cols) {
        return res.status(400).json({
          success: false,
          message: `Mã ghế "${code}" không tồn tại trong phòng ${room.name}.`,
        });
      }

      const isVip = room.vipRows.includes(rowLetter);
      const price = isVip ? room.vipPrice : room.basePrice;
      subtotal += price;

      seatDetails.push({
        seatCode: code,
        type: isVip ? 'vip' : 'standard',
        price,
      });
    }

    // Kiểm tra nhanh ghế đã bán trước khi update nguyên tử
    const alreadyBooked = uniqueSeatCodes.filter((code) => showtime.bookedSeats.includes(code));
    if (alreadyBooked.length > 0) {
      return res.status(409).json({
        success: false,
        message: `Ghế ${alreadyBooked.join(', ')} đã có người đặt trước. Vui lòng chọn ghế khác!`,
        conflictSeats: alreadyBooked,
      });
    }

    // Cập nhật nguyên tử (Atomic) trên MongoDB để ngăn chặn 2 người đặt trùng ghế cùng lúc
    const updatedShowtime = await Showtime.findOneAndUpdate(
      {
        _id: showtimeId,
        bookedSeats: { $nin: uniqueSeatCodes },
      },
      {
        $addToSet: { bookedSeats: { $each: uniqueSeatCodes } },
      },
      { new: true }
    );

    if (!updatedShowtime) {
      const latestShowtime = await Showtime.findById(showtimeId);
      const conflictSeats = uniqueSeatCodes.filter((code) =>
        latestShowtime?.bookedSeats.includes(code)
      );
      return res.status(409).json({
        success: false,
        message: `Ghế ${conflictSeats.join(', ')} vừa được khách hàng khác đặt thành công. Vui lòng chọn ghế khác!`,
        conflictSeats,
      });
    }

    // Tính giảm giá nếu có mã hợp lệ
    let discountAmount = 0;
    const normalizedCode = promoCode ? String(promoCode).trim().toUpperCase() : '';
    if (normalizedCode && PROMO_CODES[normalizedCode]) {
      const promo = PROMO_CODES[normalizedCode];
      discountAmount =
        promo.type === 'percent'
          ? Math.round((subtotal * promo.value) / 100)
          : Math.min(subtotal, promo.value);
    }

    const totalPrice = Math.max(0, subtotal - discountAmount);

    try {
      const booking = await Booking.create({
        bookingCode: generateBookingCode(),
        user: req.user._id,
        showtime: showtimeId,
        seats: seatDetails,
        promoCode: discountAmount > 0 ? normalizedCode : '',
        discountAmount,
        totalPrice,
        status: 'confirmed',
      });

      const populatedBooking = await Booking.findById(booking._id).populate({
        path: 'showtime',
        populate: [
          { path: 'movie', select: 'title posterUrl duration ageRating' },
          { path: 'room', select: 'name' },
        ],
      });

      return res.status(201).json({
        success: true,
        message: 'Đặt vé thành công! Vé của bạn đã được xác nhận.',
        data: populatedBooking,
      });
    } catch (bookingErr) {
      // Hoàn trả ghế nếu lưu booking thất bại
      await Showtime.findByIdAndUpdate(showtimeId, {
        $pull: { bookedSeats: { $in: uniqueSeatCodes } },
      });
      throw bookingErr;
    }
  } catch (error) {
    next(error);
  }
};

// GET /api/bookings/my (Member)
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate({
        path: 'showtime',
        populate: [
          { path: 'movie', select: 'title posterUrl duration ageRating' },
          { path: 'room', select: 'name' },
        ],
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/bookings/:id/cancel (Member) - Hủy vé trước giờ chiếu ít nhất 2 tiếng
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('showtime');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin vé.',
      });
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền hủy vé của người dùng khác.',
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Vé này đã được hủy trước đó.',
      });
    }

    const showtimeStart = new Date(booking.showtime.startTime).getTime();
    const twoHoursMs = 2 * 60 * 60 * 1000;

    if (showtimeStart - Date.now() < twoHoursMs) {
      return res.status(400).json({
        success: false,
        message: 'Chỉ được phép hủy vé trước giờ chiếu ít nhất 2 tiếng.',
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    const seatCodesToRelease = booking.seats.map((s) => s.seatCode);
    await Showtime.findByIdAndUpdate(booking.showtime._id, {
      $pull: { bookedSeats: { $in: seatCodesToRelease } },
    });

    res.status(200).json({
      success: true,
      message: 'Hủy vé thành công! Ghế đã được hoàn trả về hệ thống.',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createBooking, getMyBookings, cancelBooking };
