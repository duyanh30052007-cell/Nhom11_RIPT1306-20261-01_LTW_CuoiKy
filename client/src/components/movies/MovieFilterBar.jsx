import { Search, RotateCcw } from 'lucide-react';

const MovieFilterBar = ({
  search,
  onSearchChange,
  status,
  onStatusChange,
  genre,
  onGenreChange,
  date,
  onDateChange,
  genres,
  onReset,
}) => {
  return (
    <section
      aria-label="Bộ lọc tìm kiếm phim"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4"
    >
      {/* Tabs Trạng thái phim */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {[
            { value: 'all', label: 'Tất cả phim' },
            { value: 'now_showing', label: 'Phim đang chiếu' },
            { value: 'coming_soon', label: 'Phim sắp chiếu' },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => onStatusChange(tab.value)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                status === tab.value
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-600 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Đặt lại bộ lọc
        </button>
      </div>

      {/* Inputs tìm kiếm & lọc */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="movie-search" className="block text-xs font-semibold mb-1 text-slate-500">
            Tìm theo tên phim hoặc đạo diễn
          </label>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="movie-search"
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Ví dụ: Dune, Oppenheimer..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>

        <div>
          <label htmlFor="movie-genre" className="block text-xs font-semibold mb-1 text-slate-500">
            Thể loại phim
          </label>
          <select
            id="movie-genre"
            value={genre}
            onChange={(e) => onGenreChange(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="all">Tất cả thể loại</option>
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="movie-date" className="block text-xs font-semibold mb-1 text-slate-500">
            Lọc theo ngày có suất chiếu
          </label>
          <input
            id="movie-date"
            type="date"
            value={date}
            onChange={(e) => onDateChange(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>
      </div>
    </section>
  );
};

export default MovieFilterBar;
