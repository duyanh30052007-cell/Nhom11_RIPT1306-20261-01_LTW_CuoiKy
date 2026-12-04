import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useFetch } from '../../hooks/useFetch';
import { formatCurrency } from '../../utils/formatters';
import Modal from '../../components/common/Modal';
import AlertMessage from '../../components/common/AlertMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const INITIAL_ROOM = {
  name: '',
  rows: 7,
  cols: 10,
  vipRows: 'D, E',
  basePrice: 75000,
  vipPrice: 95000,
};

const AdminRoomsPage = () => {
  const { data: rooms, loading, error, refetch } = useFetch('/rooms', []);
  const [actionError, setActionError] = useState('');
  const [success, setSuccess] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [formData, setFormData] = useState(INITIAL_ROOM);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditingRoom(null);
    setFormData(INITIAL_ROOM);
    setIsModalOpen(true);
  };

  const openEdit = (room) => {
    setEditingRoom(room);
    setFormData({
      name: room.name,
      rows: room.rows,
      cols: room.cols,
      vipRows: room.vipRows?.join(', ') || '',
      basePrice: room.basePrice,
      vipPrice: room.vipPrice,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setActionError('');
    setSuccess('');

    const payload = {
      name: formData.name,
      rows: Number(formData.rows),
      cols: Number(formData.cols),
      vipRows: formData.vipRows
        .split(',')
        .map((r) => r.trim().toUpperCase())
        .filter(Boolean),
      basePrice: Number(formData.basePrice),
      vipPrice: Number(formData.vipPrice),
    };

    try {
      if (editingRoom) {
        const res = await axiosClient.put(`/rooms/${editingRoom._id}`, payload);
        setSuccess(res.message);
      } else {
        const res = await axiosClient.post('/rooms', payload);
        setSuccess(res.message);
      }
      setIsModalOpen(false);
      refetch();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa phòng chiếu "${name}"?`)) return;
    setActionError('');
    setSuccess('');
    try {
      const res = await axiosClient.delete(`/rooms/${id}`);
      setSuccess(res.message);
      refetch();
    } catch (err) {
      setActionError(err.message);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Danh Sách Phòng Chiếu ({rooms?.length || 0})</h2>
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition"
        >
          <Plus className="w-4 h-4" />
          Thêm Phòng Chiếu
        </button>
      </div>

      <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />
      <AlertMessage type="error" message={error || actionError} onClose={() => setActionError('')} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {rooms?.map((room) => (
          <div
            key={room._id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <h3 className="font-extrabold text-base">{room.name}</h3>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(room)}
                  className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-500/10"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(room._id, room.name)}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="text-xs text-slate-500 space-y-1.5">
              <p>
                <strong>Kích thước:</strong> {room.rows} hàng × {room.cols} ghế (Tổng{' '}
                {room.rows * room.cols} ghế)
              </p>
              <p>
                <strong>Hàng VIP:</strong>{' '}
                <span className="text-amber-600 dark:text-amber-400 font-bold">
                  {room.vipRows?.length ? room.vipRows.join(', ') : 'Không có'}
                </span>
              </p>
              <p>
                <strong>Giá thường:</strong> {formatCurrency(room.basePrice)} •{' '}
                <strong>Giá VIP:</strong> {formatCurrency(room.vipPrice)}
              </p>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingRoom ? 'Cập Nhật Phòng Chiếu' : 'Thêm Phòng Chiếu Mới'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Tên phòng chiếu *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Số hàng (3 - 15) *</label>
              <input
                type="number"
                min="3"
                max="15"
                required
                value={formData.rows}
                onChange={(e) => setFormData({ ...formData, rows: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Số ghế/hàng (4 - 18) *</label>
              <input
                type="number"
                min="4"
                max="18"
                required
                value={formData.cols}
                onChange={(e) => setFormData({ ...formData, cols: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Các hàng ghế VIP (cách nhau dấu phẩy, VD: D, E, F)
            </label>
            <input
              type="text"
              value={formData.vipRows}
              onChange={(e) => setFormData({ ...formData, vipRows: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm uppercase"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Giá ghế thường (VNĐ) *</label>
              <input
                type="number"
                min="20000"
                step="5000"
                required
                value={formData.basePrice}
                onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Giá ghế VIP (VNĐ) *</label>
              <input
                type="number"
                min="30000"
                step="5000"
                required
                value={formData.vipPrice}
                onChange={(e) => setFormData({ ...formData, vipPrice: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700"
            >
              {saving ? 'Đang lưu...' : 'Lưu Phòng Chiếu'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminRoomsPage;
