import { Link } from 'react-router-dom';
import { Clock, Play, Ticket } from 'lucide-react';
import { FALLBACK_POSTER, formatDate } from '../../utils/formatters';

const MovieCard = ({ movie, onOpenTrailer }) => {
  return (
    <article className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition flex flex-col">
      <div className="relative aspect-[2/3] overflow-hidden bg-slate-800">
        <img
          src={movie.posterUrl}
          alt={movie.title}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_POSTER;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-xs font-bold bg-rose-600 text-white shadow">
          {movie.ageRating || 'T13'}
        </span>
        <span
          className={`absolute top-3 right-3 px-2.5 py-1 rounded-md text-xs font-semibold shadow ${
            movie.status === 'now_showing'
              ? 'bg-emerald-600 text-white'
              : 'bg-amber-500 text-slate-950'
          }`}
        >
          {movie.status === 'now_showing' ? 'Đang chiếu' : 'Sắp chiếu'}
        </span>

        {movie.trailerUrl && (
          <button
            type="button"
            onClick={() => onOpenTrailer(movie)}
            className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-black/65 hover:bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
            aria-label={`Xem trailer ${movie.title}`}
          >
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </button>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <h3 className="font-bold text-base line-clamp-1 group-hover:text-rose-600 transition">
            <Link to={`/movies/${movie._id}`}>{movie.title}</Link>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
            {movie.genre?.join(', ')}
          </p>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-rose-500" />
            {movie.duration} phút
          </span>
          <span>KC: {formatDate(movie.releaseDate)}</span>
        </div>

        <Link
          to={`/movies/${movie._id}`}
          className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
        >
          <Ticket className="w-4 h-4" />
          {movie.status === 'now_showing' ? 'Xem Lịch & Đặt Vé' : 'Xem Chi Tiết'}
        </Link>
      </div>
    </article>
  );
};

export default MovieCard;
