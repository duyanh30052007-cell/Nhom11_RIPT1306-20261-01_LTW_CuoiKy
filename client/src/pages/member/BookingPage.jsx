import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { initShowtimeSelection, toggleSeat, clearSelectedSeats } from '../../store/seatSlice';
import SeatMap from '../../components/booking/SeatMap';
import SeatLegend from '../../components/booking/SeatLegend';
import CountdownTimer from '../../components/booking/CountdownTimer';
import BookingSummary from '../../components/booking/BookingSummary';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertMessage from '../../components/common/AlertMessage';

const BookingPage = () => {
  const { showtimeId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { selectedSeats, seatError } = useSelector((state) => state.seat);

  const [showtime, setShowtime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchShowtime = useCallback(async () => {
    try {
      const res = await axiosClient.get(`/showtimes/${showtimeId}`);
      setShowtime(res.data);
    } catch (err) {
      setError(err.message || 'Không thể tải thông tin suất chiếu');
    } finally {
      setLoading(false);
    }
  }, [showtimeId]);

  useEffect(() => {
    dispatch(initShowtimeSelection(showtimeId));
    fetchShowtime();

    return () => {
      dispatch(clearSelectedSeats());
    };
  }, [showtimeId, dispatch, fetchShowtime]);

  // Hết 5 phút giữ ghế -> bỏ chọn ghế và quay về trang phim bằng useNavigate
  const handleExpire = useCallback(() => {
    dispatch(clearSelectedSeats());
    const movieId = showtime?.movie?._id;
    alert('Đã hết thời gian 5 phút giữ ghế! Hệ thống sẽ đưa bạn quay lại trang phim.');
    navigate(movieId ? `/movies/${movieId}` : '/', { replace: true });
  }, [dispatch, navigate, showtime]);

  const handleConfirmBooking = async (promoCode) => {
    if (selectedSeats.length === 0) return;
    setSubmitting(true);
    setError('');

    try {
      await axiosClient.post('/bookings', {
        showtimeId,
        seats: selectedSeats.map((s) => s.seatCode),
        promoCode,
      });
      dispatch(clearSelectedSeats());
      navigate('/my-tickets', {
        state: { bookingSuccess: 'Đặt vé thành công! Vé của bạn đã được xác nhận.' },
      });
    } catch (err) {
      setError(err.message || 'Đặt vé thất bại');
      // Nếu lỗi 409 trùng ghế -> tải lại sơ đồ ghế mới nhất để cập nhật ghế đã bán
      if (err.status === 409) {
        dispatch(clearSelectedSeats());
        fetchShowtime();
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Đang tải sơ đồ ghế phòng chiếu..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to={showtime?.movie?._id ? `/movies/${showtime.movie._id}` : '/'}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-rose-600"
        >
          <ArrowLeft className="w-4 h-4" />
          Đổi suất chiếu khác
        </Link>

        {showtime && <CountdownTimer durationSeconds={300} onExpire={handleExpire} />}
      </div>

      <AlertMessage type="error" message={error || seatError} onClose={() => setError('')} />

      {showtime && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Cột trái: Sơ đồ ghế */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-6 shadow-sm">
            <SeatLegend
              basePrice={showtime.room?.basePrice}
              vipPrice={showtime.room?.vipPrice}
            />

            <SeatMap
              room={showtime.room}
              bookedSeats={showtime.bookedSeats}
              selectedSeats={selectedSeats}
              onToggleSeat={(seatObj) => dispatch(toggleSeat(seatObj))}
            />
          </div>

          {/* Cột phải: Tóm tắt đặt vé */}
          <BookingSummary
            showtime={showtime}
            selectedSeats={selectedSeats}
            onConfirmBooking={handleConfirmBooking}
            submitting={submitting}
          />
        </div>
      )}
    </div>
  );
};

export default BookingPage;
