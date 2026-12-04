const Movie = require('../models/Movie');
const Showtime = require('../models/Showtime');

// GET /api/movies
const getMovies = async (req, res, next) => {
  try {
    const { search, genre, status, date, page = 1, limit = 6 } = req.query;
    const query = {};

    if (search && search.trim()) {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { director: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    if (genre && genre !== 'all') {
      query.genre = { $in: [genre] };
    }

    if (status && status !== 'all') {
      query.status = status;
    }

    if (date) {
      const startOfDay = new Date(`${date}T00:00:00.000+07:00`);
      const endOfDay = new Date(`${date}T23:59:59.999+07:00`);
      const showtimesOnDate = await Showtime.find({
        startTime: { $gte: startOfDay, $lte: endOfDay },
      }).distinct('movie');
      query._id = { $in: showtimesOnDate };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 6));
    const skip = (pageNum - 1) * limitNum;

    const [movies, totalItems] = await Promise.all([
      Movie.find(query).sort({ releaseDate: -1, createdAt: -1 }).skip(skip).limit(limitNum),
      Movie.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: movies,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalItems,
        totalPages: Math.ceil(totalItems / limitNum) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/movies/genres
const getGenres = async (req, res, next) => {
  try {
    const genres = await Movie.distinct('genre');
    res.status(200).json({
      success: true,
      data: genres.sort(),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/movies/:id
const getMovieById = async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy phim yêu cầu.',
      });
    }

    const showtimes = await Showtime.find({
      movie: movie._id,
      startTime: { $gte: new Date(Date.now() - 30 * 60 * 1000) },
    })
      .populate('room', 'name rows cols vipRows basePrice vipPrice')
      .sort({ startTime: 1 });

    res.status(200).json({
      success: true,
      data: {
        ...movie.toObject(),
        showtimes,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/movies (Admin)
const createMovie = async (req, res, next) => {
  try {
    const movie = await Movie.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Thêm phim mới thành công!',
      data: movie,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/movies/:id (Admin)
const updateMovie = async (req, res, next) => {
  try {
    const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy phim để cập nhật.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Cập nhật phim thành công!',
      data: movie,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/movies/:id (Admin)
const deleteMovie = async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy phim để xóa.',
      });
    }

    const hasShowtimes = await Showtime.exists({ movie: movie._id });
    if (hasShowtimes) {
      return res.status(400).json({
        success: false,
        message: 'Không thể xóa phim đang có suất chiếu. Vui lòng xóa các suất chiếu liên quan trước.',
      });
    }

    await movie.deleteOne();
    res.status(200).json({
      success: true,
      message: 'Đã xóa phim thành công!',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMovies,
  getGenres,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
};
