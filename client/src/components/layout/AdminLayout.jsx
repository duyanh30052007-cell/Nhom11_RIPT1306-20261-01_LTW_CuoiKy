import { NavLink, Outlet } from 'react-router-dom';
import { BarChart3, Film, DoorOpen, CalendarClock } from 'lucide-react';

const AdminLayout = () => {
  const tabClass = ({ isActive }) =>
    `flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
      isActive
        ? 'bg-rose-600 text-white shadow-sm'
        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-rose-500'
    }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Bảng Điều Khiển Quản Trị Rạp</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Quản lý danh mục phim, phòng chiếu, lịch chiếu và theo dõi thống kê doanh thu
          </p>
        </div>
      </div>

      <nav aria-label="Menu quản trị" className="flex items-center gap-2 overflow-x-auto pb-2">
        <NavLink to="/admin" end className={tabClass}>
          <BarChart3 className="w-4 h-4" />
          Thống Kê Doanh Thu
        </NavLink>
        <NavLink to="/admin/movies" className={tabClass}>
          <Film className="w-4 h-4" />
          Quản Lý Phim
        </NavLink>
        <NavLink to="/admin/rooms" className={tabClass}>
          <DoorOpen className="w-4 h-4" />
          Quản Lý Phòng Chiếu
        </NavLink>
        <NavLink to="/admin/showtimes" className={tabClass}>
          <CalendarClock className="w-4 h-4" />
          Quản Lý Suất Chiếu
        </NavLink>
      </nav>

      <Outlet />
    </div>
  );
};

export default AdminLayout;
