import { useState, useEffect, useCallback } from 'react';
import axiosClient from '../../api/axiosClient';
import { useDebounce } from '../../hooks/useDebounce';
import MovieFilterBar from '../../components/movies/MovieFilterBar';
import MovieCard from '../../components/movies/MovieCard';
import TrailerModal from '../../components/movies/TrailerModal';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertMessage from '../../components/common/AlertMessage';

const HomePage = () => {
  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, totalItems: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Bộ lọc
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);
  const [status, setStatus] = useState('all');
  const [genre, setGenre] = useState('all');
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);

  // Trailer modal
  const [trailerMovie, setTrailerMovie] = useState(null);

  useEffect(() => {
    const loadGenres = async () => {
      try {
        const res = await axiosClient.get('/movies/genres');
        setGenres(res.data || []);
      } catch {
        // Bỏ qua nếu không tải được danh sách thể loại
      }
    };
    loadGenres();
  }, []);

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '8',
      });
      if (debouncedSearch) params.append('search', debouncedSearch);
      if (status !== 'all') params.append('status', status);
      if (genre !== 'all') params.append('genre', genre);
      if (date) params.append('date', date);

      const res = await axiosClient.get(`/movies?${params.toString()}`);
      setMovies(res.data || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, totalItems: 0 });
    } catch (err) {
      setError(err.message || 'Không thể tải danh sách phim');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, status, genre, date]);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  const handleResetFilters = () => {
    setSearch('');
    setStatus('all');
    setGenre('all');
    setDate('');
    setPage(1);
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white p-8 sm:p-12 shadow-xl">
        <div className="max-w-2xl space-y-4">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-rose-600/30 border border-rose-400/40 text-rose-200">
            RẠP CHIẾU PHIM THẾ HỆ MỚI • IMAX & DOLBY ATMOS
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
            Đặt Vé Xem Phim Trực Tuyến Nhanh Chóng & Chọn Ghế Trực Quan
          </h1>
          <p className="text-sm sm:text-base text-slate-300">
            Trải nghiệm điện ảnh đỉnh cao với hệ thống phòng chiếu tiêu chuẩn quốc tế. Đặt vé ngay để giữ vị trí đẹp nhất!
          </p>
        </div>
      </section>

      {/* Bộ lọc tìm kiếm */}
      <MovieFilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        status={status}
        onStatusChange={(val) => {
          setStatus(val);
          setPage(1);
        }}
        genre={genre}
        onGenreChange={(val) => {
          setGenre(val);
          setPage(1);
        }}
        date={date}
        onDateChange={(val) => {
          setDate(val);
          setPage(1);
        }}
        genres={genres}
        onReset={handleResetFilters}
      />

      <AlertMessage type="error" message={error} onClose={() => setError('')} />

      {/* Danh sách phim */}
      {loading ? (
        <LoadingSpinner text="Đang tải danh sách phim..." />
      ) : movies.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <p className="text-slate-500 font-medium">Không tìm thấy bộ phim nào phù hợp với điều kiện lọc.</p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>
              Hiển thị <strong>{movies.length}</strong> / <strong>{pagination.totalItems}</strong> bộ phim
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {movies.map((movie) => (
              <MovieCard key={movie._id} movie={movie} onOpenTrailer={setTrailerMovie} />
            ))}
          </div>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      <TrailerModal movie={trailerMovie} onClose={() => setTrailerMovie(null)} />
    </div>
  );
};

export default HomePage;
