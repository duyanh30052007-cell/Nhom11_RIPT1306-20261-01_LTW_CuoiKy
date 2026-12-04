import { DollarSign, Ticket, Film, Users } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import { formatCurrency } from '../../utils/formatters';
import StatCard from '../../components/admin/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertMessage from '../../components/common/AlertMessage';

const AdminDashboardPage = () => {
  const { data, loading, error } = useFetch('/stats/revenue', []);

  if (loading) return <LoadingSpinner text="Đang tổng hợp số liệu doanh thu..." />;
  if (error) return <AlertMessage type="error" message={error} />;
  if (!data) return null;

  const { overview, revenueByMovie, revenueByDate } = data;
  const maxMovieRevenue = Math.max(...revenueByMovie.map((m) => m.totalRevenue), 1);

  return (
    <div className="space-y-8">
      {/* Thẻ tổng quan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Tổng Doanh Thu"
          value={formatCurrency(overview.totalRevenue)}
          subtitle={`${overview.totalBookings} đơn đặt vé thành công`}
          icon={DollarSign}
          colorClass="text-emerald-600 bg-emerald-500/10"
        />
        <StatCard
          title="Tổng Vé Đã Bán"
          value={overview.totalTickets}
          subtitle="Vé đã xác nhận"
          icon={Ticket}
          colorClass="text-rose-600 bg-rose-500/10"
        />
        <StatCard
          title="Phim & Suất Chiếu"
          value={`${overview.totalMovies} phim`}
          subtitle={`${overview.totalShowtimes} suất tại ${overview.totalRooms} phòng`}
          icon={Film}
          colorClass="text-amber-600 bg-amber-500/10"
        />
        <StatCard
          title="Khách Hàng Thành Viên"
          value={overview.totalUsers}
          subtitle="Tài khoản đã đăng ký"
          icon={Users}
          colorClass="text-sky-600 bg-sky-500/10"
        />
      </div>

      {/* Bảng thống kê Aggregation Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Doanh thu theo phim */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
          <h2 className="text-lg font-extrabold">Doanh Thu Theo Phim (Aggregation)</h2>
          {revenueByMovie.length === 0 ? (
            <p className="text-sm text-slate-500">Chưa có dữ liệu doanh thu.</p>
          ) : (
            <div className="space-y-4">
              {revenueByMovie.map((item) => {
                const percent = Math.round((item.totalRevenue / maxMovieRevenue) * 100);
                return (
                  <div key={item._id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-bold line-clamp-1">{item.movieTitle}</span>
                      <span className="font-extrabold text-rose-600 shrink-0 ml-2">
                        {formatCurrency(item.totalRevenue)}
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-rose-600 rounded-full"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500">
                      Đã bán {item.ticketsSold} vé ({item.bookingCount} lượt đặt)
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Doanh thu theo ngày */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
          <h2 className="text-lg font-extrabold">Doanh Thu Theo Ngày (Aggregation)</h2>
          {revenueByDate.length === 0 ? (
            <p className="text-sm text-slate-500">Chưa có dữ liệu giao dịch.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5">Ngày</th>
                    <th className="py-2.5 text-center">Số đơn</th>
                    <th className="py-2.5 text-center">Số vé</th>
                    <th className="py-2.5 text-right">Doanh thu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {revenueByDate.map((row) => (
                    <tr key={row._id}>
                      <td className="py-3 font-semibold">{row._id}</td>
                      <td className="py-3 text-center">{row.bookingCount}</td>
                      <td className="py-3 text-center">{row.ticketsSold}</td>
                      <td className="py-3 text-right font-bold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(row.totalRevenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
