import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, Film, UserCheck } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import { FALLBACK_POSTER, formatDate } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertMessage from '../../components/common/AlertMessage';
import ShowtimeList from '../../components/movies/ShowtimeList';

const MovieDetailPage = () => {
  const { id } = useParams();
  const { data: movie, loading, error } = useFetch(`/movies/${id}`, [id]);

  if (loading) return <LoadingSpinner text="Đang tải thông tin chi tiết phim..." />;
  if (error) return <AlertMessage type="error" message={error} />;
  if (!movie) return null;

  return (
    <div className="space-y-10">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-rose-600 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Quay lại danh sách phim
      </Link>

      {/* Thông tin phim */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="aspect-[2/3] rounded-2xl overflow-hidden bg-slate-800 shadow-lg">
          <img
            src={movie.posterUrl}
            alt={movie.title}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_POSTER;
            }}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="md:col-span-2 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-rose-600 text-white">
              {movie.ageRating}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800">
              {movie.status === 'now_showing' ? 'Đang chiếu' : 'Sắp chiếu'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold">{movie.title}</h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {movie.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm pt-2">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Film className="w-4 h-4 text-rose-500 shrink-0" />
              <span>
                <strong>Thể loại:</strong> {movie.genre?.join(', ')}
              </span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Clock className="w-4 h-4 text-rose-500 shrink-0" />
              <span>
                <strong>Thời lượng:</strong> {movie.duration} phút
              </span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Calendar className="w-4 h-4 text-rose-500 shrink-0" />
              <span>
                <strong>Khởi chiếu:</strong> {formatDate(movie.releaseDate)}
              </span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <UserCheck className="w-4 h-4 text-rose-500 shrink-0" />
              <span>
                <strong>Đạo diễn:</strong> {movie.director}
              </span>
            </div>
          </div>

          {movie.cast?.length > 0 && (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              <strong>Diễn viên:</strong> {movie.cast.join(', ')}
            </p>
          )}

          {/* Trailer YouTube nhúng */}
          {movie.trailerUrl && (
            <div className="pt-3 space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Trailer Chính Thức
              </h2>
              <div className="aspect-video max-w-xl rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-black">
                <iframe
                  src={movie.trailerUrl}
                  title={`Trailer ${movie.title}`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Danh sách suất chiếu */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold">Chọn Suất Chiếu</h2>
        <ShowtimeList showtimes={movie.showtimes} />
      </section>
    </div>
  );
};

export default MovieDetailPage;
