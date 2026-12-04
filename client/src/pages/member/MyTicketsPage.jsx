import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';
import { useFetch } from '../../hooks/useFetch';
import TicketCard from '../../components/booking/TicketCard';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertMessage from '../../components/common/AlertMessage';
import { formatDateTime } from '../../utils/formatters';

const MyTicketsPage = () => {
  const location = useLocation();
  const { data: bookings, loading, error, refetch } = useFetch('/bookings/my', []);

  const [flashMessage, setFlashMessage] = useState(location.state?.bookingSuccess || '');
  const [actionError, setActionError] = useState('');
  const [cancellingId, setCancellingId] = useState('');
  const [qrTicket, setQrTicket] = useState(null);

  useEffect(() => {
    if (location.state?.bookingSuccess) {
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleCancelTicket = async (bookingId) => {
    if (!window.confirm('Bạn có chắc chắn muốn hủy vé này không?')) return;
    setCancellingId(bookingId);
    setActionError('');
    setFlashMessage('');

    try {
      const res = await axiosClient.patch(`/bookings/${bookingId}/cancel`);
      setFlashMessage(res.message || 'Đã hủy vé thành công.');
      refetch();
    } catch (err) {
      setActionError(err.message || 'Không thể hủy vé');
    } finally {
      setCancellingId('');
    }
  };

  if (loading) return <LoadingSpinner text="Đang tải lịch sử đặt vé..." />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Lịch Sử Đặt Vé Của Tôi</h1>
        <p className="text-sm text-slate-500">
          Quản lý vé điện tử và hỗ trợ hủy vé miễn phí trước giờ chiếu ít nhất 2 tiếng
        </p>
      </div>

      <AlertMessage type="success" message={flashMessage} onClose={() => setFlashMessage('')} />
      <AlertMessage type="error" message={error || actionError} onClose={() => setActionError('')} />

      {!bookings || bookings.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <p className="text-slate-500">Bạn chưa có giao dịch đặt vé nào.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <TicketCard
              key={booking._id}
              booking={booking}
              onCancelTicket={handleCancelTicket}
              onShowQR={setQrTicket}
              cancellingId={cancellingId}
            />
          ))}
        </div>
      )}

      {/* Modal hiển thị mã QR Check-in */}
      <Modal
        isOpen={Boolean(qrTicket)}
        onClose={() => setQrTicket(null)}
        title="Vé Điện Tử Check-In Rạp"
        maxWidth="max-w-sm"
      >
        {qrTicket && (
          <div className="text-center space-y-4">
            <div className="p-4 bg-white rounded-2xl inline-block border border-slate-200 shadow-inner">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                  `CINEMAX|${qrTicket.bookingCode}|${qrTicket.seats?.map((s) => s.seatCode).join(',')}`
                )}`}
                alt={`QR Code ${qrTicket.bookingCode}`}
                className="w-44 h-44 mx-auto"
              />
            </div>
            <div className="space-y-1">
              <p className="font-mono text-lg font-black text-rose-600">{qrTicket.bookingCode}</p>
              <p className="font-bold text-sm">{qrTicket.showtime?.movie?.title}</p>
              <p className="text-xs text-slate-500">
                {qrTicket.showtime?.room?.name} • {formatDateTime(qrTicket.showtime?.startTime)}
              </p>
              <p className="text-xs font-semibold">
                Ghế: {qrTicket.seats?.map((s) => s.seatCode).join(', ')}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MyTicketsPage;
