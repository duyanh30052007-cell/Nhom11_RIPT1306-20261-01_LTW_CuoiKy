import { useNavigate } from 'react-router-dom';
import { CalendarClock, DoorOpen, Users } from 'lucide-react';
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';

const ShowtimeList = ({ showtimes }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  if (!showtimes || showtimes.length === 0) {
    return (
      <div className="p-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm text-slate-500">
        Hiện chưa có suất chiếu sắp tới cho phim này. Vui lòng quay lại sau!
      </div>
    );
  }

  // Nhóm suất chiếu theo ngày
  const groupedByDate = showtimes.reduce((acc, st) => {
    const dateKey = formatDate(st.startTime);
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(st);
    return acc;
  }, {});

  const handleSelectShowtime = (showtimeId) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/booking/${showtimeId}` } } });
      return;
    }
    navigate(`/booking/${showtimeId}`);
  };

  return (
    <div className="space-y-6">
      {Object.entries(groupedByDate).map(([dateLabel, items]) => (
        <div
          key={dateLabel}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-center gap-2 font-bold text-rose-600">
            <CalendarClock className="w-5 h-5" />
            <span>{dateLabel}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {items.map((st) => {
              const totalSeats = (st.room?.rows || 0) * (st.room?.cols || 0);
              const availableSeats = Math.max(0, totalSeats - (st.bookedSeats?.length || 0));

              return (
                <button
                  key={st._id}
                  type="button"
                  disabled={availableSeats === 0}
                  onClick={() => handleSelectShowtime(st._id)}
                  className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-rose-500 hover:bg-rose-50/50 dark:hover:bg-rose-950/20 disabled:opacity-50 transition space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {formatTime(st.startTime)}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-medium">
                      ~ {formatTime(st.endTime)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                    <DoorOpen className="w-3.5 h-3.5 text-rose-500" />
                    <span>{st.room?.name}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                      <Users className="w-3.5 h-3.5" />
                      Còn {availableSeats}/{totalSeats} ghế
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      Từ {formatCurrency(st.room?.basePrice)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ShowtimeList;
