require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');
const { notFound, errorHandler } = require('./src/middleware/errorMiddleware');

const authRoutes = require('./src/routes/authRoutes');
const movieRoutes = require('./src/routes/movieRoutes');
const roomRoutes = require('./src/routes/roomRoutes');
const showtimeRoutes = require('./src/routes/showtimeRoutes');
const bookingRoutes = require('./src/routes/bookingRoutes');
const statsRoutes = require('./src/routes/statsRoutes');

const app = express();

// Kết nối cơ sở dữ liệu
connectDB();

// Middleware toàn cục
app.use(cors());
app.use(express.json());

// Route kiểm tra trạng thái server
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'CineMax API đang hoạt động ổn định!' });
});

// Các REST API Endpoint tách theo tài nguyên (danh từ số nhiều)
app.use('/api/auth', authRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/showtimes', showtimeRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/stats', statsRoutes);

// Middleware xử lý 404 & lỗi tập trung
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server CineMax đang chạy tại http://localhost:${PORT}`);
});
