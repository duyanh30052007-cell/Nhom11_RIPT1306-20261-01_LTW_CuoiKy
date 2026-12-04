const Booking = require('../models/Booking');
const Movie = require('../models/Movie');
const Room = require('../models/Room');
const Showtime = require('../models/Showtime');
const User = require('../models/User');

// GET /api/stats/revenue (Admin) - Thống kê doanh thu theo phim & theo ngày bằng Aggregation Pipeline
const getRevenueStats = async (req, res, next) => {
  try {
    const [revenueByMovie, revenueByDate, overviewAgg, totalMovies, totalRooms, totalShowtimes, totalUsers] =
      await Promise.all([
        // 1. Aggregation Pipeline: Doanh thu theo từng phim
        Booking.aggregate([
          { $match: { status: 'confirmed' } },
          {
            $lookup: {
              from: 'showtimes',
              localField: 'showtime',
              foreignField: '_id',
              as: 'showtimeInfo',
            },
          },
          { $unwind: '$showtimeInfo' },
          {
            $lookup: {
              from: 'movies',
              localField: 'showtimeInfo.movie',
              foreignField: '_id',
              as: 'movieInfo',
            },
          },
          { $unwind: '$movieInfo' },
          {
            $group: {
              _id: '$movieInfo._id',
              movieTitle: { $first: '$movieInfo.title' },
              posterUrl: { $first: '$movieInfo.posterUrl' },
              totalRevenue: { $sum: '$totalPrice' },
              ticketsSold: { $sum: { $size: '$seats' } },
              bookingCount: { $sum: 1 },
            },
          },
          { $sort: { totalRevenue: -1 } },
        ]),

        // 2. Aggregation Pipeline: Doanh thu theo ngày
        Booking.aggregate([
          { $match: { status: 'confirmed' } },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: '%Y-%m-%d',
                  date: '$createdAt',
                  timezone: '+07:00',
                },
              },
              totalRevenue: { $sum: '$totalPrice' },
              ticketsSold: { $sum: { $size: '$seats' } },
              bookingCount: { $sum: 1 },
            },
          },
          { $sort: { _id: -1 } },
          { $limit: 14 },
        ]),

        // 3. Tổng hợp doanh thu toàn hệ thống
        Booking.aggregate([
          { $match: { status: 'confirmed' } },
          {
            $group: {
              _id: null,
              totalRevenue: { $sum: '$totalPrice' },
              totalTickets: { $sum: { $size: '$seats' } },
              totalBookings: { $sum: 1 },
            },
          },
        ]),

        Movie.countDocuments(),
        Room.countDocuments(),
        Showtime.countDocuments(),
        User.countDocuments({ role: 'member' }),
      ]);

    const summary = overviewAgg[0] || {
      totalRevenue: 0,
      totalTickets: 0,
      totalBookings: 0,
    };

    res.status(200).json({
      success: true,
      data: {
        overview: {
          ...summary,
          totalMovies,
          totalRooms,
          totalShowtimes,
          totalUsers,
        },
        revenueByMovie,
        revenueByDate,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRevenueStats };
