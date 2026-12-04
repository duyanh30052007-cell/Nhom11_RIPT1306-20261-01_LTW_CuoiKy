const Showtime = require('../models/Showtime');
const Movie = require('../models/Movie');
const Room = require('../models/Room');

const formatTimeVN = (dateObj) => {
  return new Date(dateObj).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

// GET /api/showtimes
const getShowtimes = async (req, res, next) => {
  try {
    const { movie, room, date } = req.query;
    const query = {};

    if (movie) query.movie = movie;
    if (room) query.room = room;
    if (date) {
      const startOfDay = new Date(`${date}T00:00:00.000+07:00`);
      const endOfDay = new Date(`${date}T23:59:59.999+07:00`);
      query.startTime = { $gte: startOfDay, $lte: endOfDay };
    }

    const showtimes = await Showtime.find(query)
      .populate('movie', 'title duration posterUrl genre ageRating')
      .populate('room', 'name rows cols vipRows basePrice vipPrice')
      .sort({ startTime: 1 });

    res.status(200).json({
      success: true,
      data: showtimes,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/showtimes/:id
const getShowtimeById = async (req, res, next) => {
  try {
    const showtime = await Showtime.findById(req.params.id)
      .populate('movie', 'title duration posterUrl genre ageRating')
      .populate('room', 'name rows cols vipRows basePrice vipPrice');

    if (!showtime) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy suất chiếu.',
      });
    }

    res.status(200).json({
      success: true,
      data: showtime,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/showtimes (Admin) - Chặn tạo hai suất chồng giờ trong cùng phòng
const createShowtime = async (req, res, next) => {
  try {
    const { movie: movieId, room: roomId, startTime } = req.body;

    const [movie, room] = await Promise.all([
      Movie.findById(movieId),
      Room.findById(roomId),
    ]);

    if (!movie) {
      return res.status(404).json({ success: false, message: 'Phim không tồn tại.' });
    }
    if (!room) {
      return res.status(404).json({ success: false, message: 'Phòng chiếu không tồn tại.' });
    }

    const start = new Date(startTime);
    if (Number.isNaN(start.getTime())) {
      return res.status(400).json({ success: false, message: 'Thời gian chiếu không hợp lệ.' });
    }

    // Thời lượng phim + 15 phút dọn phòng
    const end = new Date(start.getTime() + (movie.duration + 15) * 60 * 1000);

    // Kiểm tra trùng lịch trong cùng phòng
    const overlappingShowtime = await Showtime.findOne({
      room: roomId,
      startTime: { $lt: end },
      endTime: { $gt: start },
    }).populate('movie', 'title');

    if (overlappingShowtime) {
      return res.status(400).json({
        success: false,
        message: `Chồng lịch chiếu tại ${room.name}! Đang có phim "${overlappingShowtime.movie?.title}" chiếu từ ${formatTimeVN(
          overlappingShowtime.startTime
        )} đến ${formatTimeVN(overlappingShowtime.endTime)}.`,
      });
    }

    const showtime = await Showtime.create({
      movie: movieId,
      room: roomId,
      startTime: start,
      endTime: end,
      bookedSeats: [],
    });

    const populated = await Showtime.findById(showtime._id)
      .populate('movie', 'title duration posterUrl genre ageRating')
      .populate('room', 'name rows cols vipRows basePrice vipPrice');

    res.status(201).json({
      success: true,
      message: 'Tạo suất chiếu mới thành công!',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/showtimes/:id (Admin)
const deleteShowtime = async (req, res, next) => {
  try {
    const showtime = await Showtime.findById(req.params.id);
    if (!showtime) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy suất chiếu.' });
    }

    if (showtime.bookedSeats.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Không thể xóa suất chiếu đã có khán giả đặt vé.',
      });
    }

    await showtime.deleteOne();
    res.status(200).json({
      success: true,
      message: 'Đã xóa suất chiếu thành công!',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getShowtimes,
  getShowtimeById,
  createShowtime,
  deleteShowtime,
};
