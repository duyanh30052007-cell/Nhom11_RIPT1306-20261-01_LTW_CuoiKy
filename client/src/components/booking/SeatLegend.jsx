import { formatCurrency } from '../../utils/formatters';

const SeatLegend = ({ basePrice, vipPrice }) => {
  return (
    <div className="flex flex-wrap items-center justify-center gap-5 py-3 px-4 rounded-xl bg-slate-100 dark:bg-slate-800/70 text-xs font-medium">
      <div className="flex items-center gap-2">
        <span className="w-5 h-5 rounded-md bg-slate-200 dark:bg-slate-700 border border-slate-400 dark:border-slate-500 inline-block" />
        <span>Ghế thường ({formatCurrency(basePrice)})</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-5 h-5 rounded-md bg-amber-500/20 border-2 border-amber-500 inline-block" />
        <span>Ghế VIP ({formatCurrency(vipPrice)})</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-5 h-5 rounded-md bg-rose-600 inline-block" />
        <span>Đang chọn</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-5 h-5 rounded-md bg-slate-400 dark:bg-slate-600 opacity-50 inline-block" />
        <span>Đã bán</span>
      </div>
    </div>
  );
};

export default SeatLegend;
