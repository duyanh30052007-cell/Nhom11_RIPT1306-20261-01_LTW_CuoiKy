import { getRowLabel } from '../../utils/formatters';

const SeatMap = ({ room, bookedSeats = [], selectedSeats = [], onToggleSeat }) => {
  if (!room) return null;

  const rowIndexes = Array.from({ length: room.rows }, (_, idx) => idx);
  const colIndexes = Array.from({ length: room.cols }, (_, idx) => idx + 1);

  return (
    <div className="space-y-6">
      {/* Màn hình chiếu */}
      <div className="text-center space-y-2">
        <div className="h-2.5 max-w-md mx-auto rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-rose-500 cinema-screen" />
        <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">
          Màn Hình Chiếu ({room.name})
        </p>
      </div>

      {/* Lưới ghế sinh động từ rows & cols */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-max flex flex-col items-center gap-2">
          {rowIndexes.map((rIdx) => {
            const rowLetter = getRowLabel(rIdx);
            const isVipRow = room.vipRows?.includes(rowLetter);

            return (
              <div key={rowLetter} className="flex items-center gap-1.5 sm:gap-2">
                <span className="w-6 text-center text-xs font-bold text-slate-400">
                  {rowLetter}
                </span>

                {colIndexes.map((colNum) => {
                  const seatCode = `${rowLetter}${colNum}`;
                  const isBooked = bookedSeats.includes(seatCode);
                  const isSelected = selectedSeats.some((s) => s.seatCode === seatCode);

                  let seatStyle =
                    'bg-slate-200 dark:bg-slate-800 border border-slate-400 dark:border-slate-600 text-slate-800 dark:text-slate-200 hover:border-rose-500';

                  if (isVipRow) {
                    seatStyle =
                      'bg-amber-500/15 border-2 border-amber-500 text-amber-700 dark:text-amber-300 hover:bg-amber-500/30';
                  }

                  if (isSelected) {
                    seatStyle =
                      'bg-rose-600 border-2 border-rose-500 text-white font-bold shadow-md scale-105';
                  }

                  if (isBooked) {
                    seatStyle =
                      'bg-slate-400/50 dark:bg-slate-700/50 border border-slate-400/40 text-slate-400 cursor-not-allowed line-through';
                  }

                  return (
                    <button
                      key={seatCode}
                      type="button"
                      disabled={isBooked}
                      onClick={() =>
                        onToggleSeat({
                          seatCode,
                          type: isVipRow ? 'vip' : 'standard',
                          price: isVipRow ? room.vipPrice : room.basePrice,
                        })
                      }
                      title={
                        isBooked
                          ? `Ghế ${seatCode} đã bán`
                          : `Ghế ${seatCode} (${isVipRow ? 'VIP' : 'Thường'})`
                      }
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-[11px] sm:text-xs font-medium transition flex items-center justify-center ${seatStyle}`}
                    >
                      {seatCode}
                    </button>
                  );
                })}

                <span className="w-6 text-center text-xs font-bold text-slate-400">
                  {rowLetter}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SeatMap;
