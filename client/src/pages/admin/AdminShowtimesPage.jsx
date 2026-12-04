import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { formatDateTime } from '../../utils/formatters';
import AlertMessage from '../../components/common/AlertMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminShowtimesPage = () => {
  const [showtimes, setShowtimes] = useState([]);
  const [movies, setMovies] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({ movie: '', room: '', startTime: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [stRes, mvRes, rmRes] = await Promise.all([
        axiosClient.get('/showtimes'),
        axiosClient.get('/movies?limit=50'),
        axiosClient.get('/rooms'),
      ]);
      setShowtimes(stRes.data || []);
      setMovies(mvRes.data || []);
      setRooms(rmRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateShowtime = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.movie || !formData.room || !formData.startTime) {
      setError('Vui lòng chọn đầy đủ phim, phòng chiếu và thời gian bắt đầu.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await axiosClient.post('/showtimes', {
        movie: formData.movie,
        room: formData.room,
        startTime: new Date(formData.startTime).toISOString(),
      });
      setSuccess(res.message);
      setFormData({ ...formData, startTime: '' });
      loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa suất chiếu này?')) return;
    setError('');
    setSuccess('');
    try {
      const res = await axiosClient.delete(`/showtimes/${id}`);
      setSuccess(res.message);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* Form tạo suất chiếu mới */}
      <form
        onSubmit={handleCreateShowtime}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm"
      >
        <h2 className="text-base font-extrabold">Thêm Suất Chiếu Mới (Tự Động Chặn Trùng Giờ)</h2>

        <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />
        <AlertMessage type="error" message={error} onClose={() => setError('')} />

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold mb-1">Chọn phim *</label>
            <select
              value={formData.movie}
              onChange={(e) => setFormData({ ...formData, movie: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="">-- Chọn phim --</option>
              {movies.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.title} ({m.duration}p)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Chọn phòng chiếu *</label>
            <select
              value={formData.room}
              onChange={(e) => setFormData({ ...formData, room: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="">-- Chọn phòng --</option>
              {rooms.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Giờ bắt đầu chiếu *</label>
            <input
              type="datetime-local"
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            {submitting ? 'Đang tạo...' : 'Tạo Suất Chiếu'}
          </button>
        </div>
      </form>

      {/* Bảng danh sách suất chiếu */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-x-auto shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Phim</th>
              <th className="px-4 py-3">Phòng chiếu</th>
              <th className="px-4 py-3">Bắt đầu</th>
              <th className="px-4 py-3">Kết thúc (gồm 15p dọn)</th>
              <th className="px-4 py-3 text-center">Ghế đã đặt</th>
              <th className="px-4 py-3 text-right">Xóa</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {showtimes.map((st) => (
              <tr key={st._id}>
                <td className="px-4 py-3 font-bold">{st.movie?.title}</td>
                <td className="px-4 py-3">{st.room?.name}</td>
                <td className="px-4 py-3">{formatDateTime(st.startTime)}</td>
                <td className="px-4 py-3 text-slate-500">{formatDateTime(st.endTime)}</td>
                <td className="px-4 py-3 text-center font-semibold">
                  {st.bookedSeats?.length || 0} / {(st.room?.rows || 0) * (st.room?.cols || 0)}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(st._id)}
                    className="p-2 rounded-lg text-rose-600 hover:bg-rose-500/10"
                    title="Xóa suất chiếu"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminShowtimesPage;
