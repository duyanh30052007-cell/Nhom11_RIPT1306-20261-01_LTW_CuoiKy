import { Calendar, Clock, DoorOpen, QrCode, XCircle } from 'lucide-react';
import { FALLBACK_POSTER, formatCurrency, formatDate, formatTime } from '../../utils/formatters';

const TicketCard = ({ booking, onCancelTicket, onShowQR, cancellingId }) => {
  const showtime = booking.showtime;
  const movie = showtime?.movie;
  const startTimeMs = new Date(showtime?.startTime).getTime();
  const canCancel =
    booking.status === 'confirmed' && startTimeMs - Date.now() >= 2 * 60 * 60 * 1000;

  return (
    <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col sm:flex-row">
      <img
        src={movie?.posterUrl}
        alt={movie?.title}
        onError={(e) => {
          e.currentTarget.src = FALLBACK_POSTER;
        }}
        className="w-full sm:w-36 h-48 sm:h-auto object-cover bg-slate-800"
      />

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className="text-xs font-mono font-bold text-rose-600">
              Mã vé: {booking.bookingCode}
            </span>
            <h3 className="text-lg font-extrabold mt-0.5">{movie?.title}</h3>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              booking.status === 'confirmed'
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'bg-slate-500/15 text-slate-500'
            }`}
          >
            {booking.status === 'confirmed' ? 'Đã xác nhận' : 'Đã hủy'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <DoorOpen className="w-4 h-4 text-rose-500" />
            <span>{showtime?.room?.name}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-rose-500" />
            <span>{formatDate(showtime?.startTime)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-rose-500" />
            <span>{formatTime(showtime?.startTime)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="text-sm">
            <span className="text-slate-500">Ghế: </span>
            <strong className="text-slate-900 dark:text-white">
              {booking.seats?.map((s) => s.seatCode).join(', ')}
            </strong>
            <span className="mx-2 text-slate-300">|</span>
            <span className="font-extrabold text-rose-600">
              {formatCurrency(booking.totalPrice)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {booking.status === 'confirmed' && (
              <button
                type="button"
                onClick={() => onShowQR(booking)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold transition"
              >
                <QrCode className="w-4 h-4 text-rose-600" />
                Mã QR Vé
              </button>
            )}

            {canCancel && (
              <button
                type="button"
                disabled={cancellingId === booking._id}
                onClick={() => onCancelTicket(booking._id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold transition"
              >
                <XCircle className="w-4 h-4" />
                {cancellingId === booking._id ? 'Đang hủy...' : 'Hủy vé'}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export default TicketCard;
