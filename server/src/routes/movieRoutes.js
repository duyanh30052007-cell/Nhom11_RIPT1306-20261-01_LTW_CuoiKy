const express = require('express');
const {
  getMovies,
  getGenres,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
} = require('../controllers/movieController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateRequiredFields } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getMovies);
router.get('/genres', getGenres);
router.get('/:id', getMovieById);
router.post(
  '/',
  protect,
  authorize('admin'),
  validateRequiredFields(['title', 'description', 'genre', 'duration', 'releaseDate', 'posterUrl']),
  createMovie
);
router.put('/:id', protect, authorize('admin'), updateMovie);
router.delete('/:id', protect, authorize('admin'), deleteMovie);

module.exports = router;
