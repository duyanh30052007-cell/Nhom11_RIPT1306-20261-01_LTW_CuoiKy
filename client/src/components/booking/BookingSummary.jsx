import { useState, useMemo } from 'react';
import { Tag, TicketCheck } from 'lucide-react';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

const PROMO_RULES = {
  GIAM20: { type: 'percent', value: 20, desc: 'Giảm 20% tổng tiền vé' },
  SINHVIEN: { type: 'fixed', value: 15000, desc: 'Giảm 15.000đ ưu đãi sinh viên' },
};

const BookingSummary = ({ showtime, selectedSeats, onConfirmBooking, submitting }) => {
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoMsg, setPromoMsg] = useState('');

  // Tính tổng tiền và giảm giá bằng useMemo theo đúng yêu cầu đề bài
  const { subtotal, discountAmount, finalTotal } = useMemo(() => {
    const rawTotal = selectedSeats.reduce((sum, item) => sum + item.price, 0);
    let discount = 0;

    if (appliedPromo && PROMO_RULES[appliedPromo] && rawTotal > 0) {
      const rule = PROMO_RULES[appliedPromo];
      discount =
        rule.type === 'percent'
          ? Math.round((rawTotal * rule.value) / 100)
          : Math.min(rawTotal, rule.value);
    }

    return {
      subtotal: rawTotal,
      discountAmount: discount,
      finalTotal: Math.max(0, rawTotal - discount),
    };
  }, [selectedSeats, appliedPromo]);

  const handleApplyPromo = () => {
    const normalized = promoInput.trim().toUpperCase();
    if (!normalized) {
      setAppliedPromo('');
      setPromoMsg('');
      return;
    }
    if (PROMO_RULES[normalized]) {
      setAppliedPromo(normalized);
      setPromoMsg(`Áp dụng thành công: ${PROMO_RULES[normalized].desc}`);
    } else {
      setAppliedPromo('');
      setPromoMsg('Mã giảm giá không hợp lệ (Thử: GIAM20 hoặc SINHVIEN)');
    }
  };

  return (
    <aside className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5 shadow-sm sticky top-24">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h2 className="text-lg font-extrabold">{showtime?.movie?.title}</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {showtime?.room?.name} • {formatDateTime(showtime?.startTime)}
        </p>
      </div>

      {/* Danh sách ghế đã chọn */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>GHẾ ĐÃ CHỌN ({selectedSeats.length}/8)</span>
          <span>THÀNH TIỀN</span>
        </div>

        {selectedSeats.length === 0 ? (
          <p className="text-sm text-slate-400 py-4 text-center border border-dashed border-slate-300 dark:border-slate-700 rounded-xl">
            Vui lòng chọn ghế trên sơ đồ bên trái
          </p>
        ) : (
          <ul className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {selectedSeats.map((s) => (
              <li
                key={s.seatCode}
                className="flex items-center justify-between text-sm bg-slate-50 dark:bg-slate-800/60 px-3 py-2 rounded-lg"
              >
                <span>
                  Ghế <strong>{s.seatCode}</strong>{' '}
                  <span className="text-xs text-slate-500">
                    ({s.type === 'vip' ? 'VIP' : 'Thường'})
                  </span>
                </span>
                <span className="font-semibold">{formatCurrency(s.price)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Mã giảm giá */}
      <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
        <label htmlFor="promo-code" className="text-xs font-semibold text-slate-500 flex items-center gap-1">
          <Tag className="w-3.5 h-3.5" /> Mã giảm giá (GIAM20 / SINHVIEN)
        </label>
        <div className="flex gap-2">
          <input
            id="promo-code"
            type="text"
            value={promoInput}
            onChange={(e) => setPromoInput(e.target.value)}
            placeholder="Nhập mã ưu đãi..."
            className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm uppercase"
          />
          <button
            type="button"
            onClick={handleApplyPromo}
            className="px-3.5 py-2 rounded-xl bg-slate-800 dark:bg-slate-700 text-white text-xs font-semibold hover:bg-slate-700 transition"
          >
            Áp dụng
          </button>
        </div>
        {promoMsg && (
          <p className={`text-xs ${appliedPromo ? 'text-emerald-500' : 'text-rose-500'}`}>
            {promoMsg}
          </p>
        )}
      </div>

      {/* Tổng cộng */}
      <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800 text-sm">
        <div className="flex justify-between text-slate-500">
          <span>Tạm tính</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        {discountAmount > 0 && (
          <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
            <span>Giảm giá ({appliedPromo})</span>
            <span>-{formatCurrency(discountAmount)}</span>
          </div>
        )}
        <div className="flex justify-between items-center text-base font-extrabold pt-2 border-t border-slate-200 dark:border-slate-800">
          <span>Tổng thanh toán</span>
          <span className="text-xl text-rose-600">{formatCurrency(finalTotal)}</span>
        </div>
      </div>

      <button
        type="button"
        disabled={selectedSeats.length === 0 || submitting}
        onClick={() => onConfirmBooking(appliedPromo)}
        className="w-full py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-rose-600/20 transition"
      >
        <TicketCheck className="w-5 h-5" />
        {submitting ? 'Đang xử lý đặt vé...' : 'Xác Nhận Đặt Vé'}
      </button>
    </aside>
  );
};

export default BookingSummary;
