require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./src/config/db');
const User = require('./src/models/User');
const Movie = require('./src/models/Movie');
const Room = require('./src/models/Room');
const Showtime = require('./src/models/Showtime');
const Booking = require('./src/models/Booking');

const seedData = async () => {
  try {
    await connectDB();

    console.log('Đang xóa dữ liệu cũ...');
    await Promise.all([
      Booking.deleteMany({}),
      Showtime.deleteMany({}),
      Movie.deleteMany({}),
      Room.deleteMany({}),
      User.deleteMany({}),
    ]);

    console.log('Đang tạo tài khoản người dùng...');
    const users = await User.create([
      {
        name: 'Quản Trị Viên CineMax',
        email: 'admin@cinemax.vn',
        password: 'Admin@123',
        phone: '0901000111',
        role: 'admin',
      },
      {
        name: 'Nguyễn Văn An',
        email: 'nguyenvana@gmail.com',
        password: '123456',
        phone: '0912345678',
        role: 'member',
      },
      {
        name: 'Trần Thị Bình',
        email: 'tranthib@gmail.com',
        password: '123456',
        phone: '0987654321',
        role: 'member',
      },
    ]);

    const member1 = users[1];
    const member2 = users[2];

    console.log('Đang tạo phòng chiếu...');
    const rooms = await Room.create([
      {
        name: 'Phòng 01 - Standard 2D',
        rows: 7,
        cols: 10,
        vipRows: ['D', 'E'],
        basePrice: 75000,
        vipPrice: 95000,
      },
      {
        name: 'Phòng 02 - IMAX Laser',
        rows: 8,
        cols: 12,
        vipRows: ['D', 'E', 'F'],
        basePrice: 110000,
        vipPrice: 140000,
      },
      {
        name: 'Phòng 03 - Dolby Atmos',
        rows: 6,
        cols: 9,
        vipRows: ['C', 'D'],
        basePrice: 85000,
        vipPrice: 105000,
      },
    ]);

    console.log('Đang tạo danh sách phim...');
    const movies = await Movie.create([
      {
        title: 'Dune: Hành Tinh Cát - Phần Hai',
        description:
          'Paul Atreides hợp nhất với Chani và người Fremen để trả thù những kẻ âm mưu hủy diệt gia tộc anh, đồng thời đứng trước lựa chọn định mệnh của vũ trụ.',
        genre: ['Khoa học viễn tưởng', 'Hành động', 'Phiêu lưu'],
        duration: 166,
        releaseDate: new Date('2026-11-01'),
        status: 'now_showing',
        posterUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
        trailerUrl: 'https://www.youtube.com/embed/Way9Dexny3w',
        director: 'Denis Villeneuve',
        cast: ['Timothée Chalamet', 'Zendaya', 'Rebecca Ferguson'],
        ageRating: 'T13',
      },
      {
        title: 'Oppenheimer: Cha Đẻ Bom Nguyên Tử',
        description:
          'Câu chuyện lịch sử kịch tính về nhà vật lý lý thuyết J. Robert Oppenheimer và vai trò của ông trong Dự án Manhattan phát triển vũ khí hạt nhân đầu tiên.',
        genre: ['Tâm lý', 'Lịch sử', 'Chính kịch'],
        duration: 180,
        releaseDate: new Date('2026-10-25'),
        status: 'now_showing',
        posterUrl: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=600&q=80',
        trailerUrl: 'https://www.youtube.com/embed/uYPbbksJxIg',
        director: 'Christopher Nolan',
        cast: ['Cillian Murphy', 'Emily Blunt', 'Robert Downey Jr.'],
        ageRating: 'T16',
      },
      {
        title: 'Interstellar: Hố Đen Tử Thần',
        description:
          'Khi Trái Đất dần trở nên không thể sinh sống, một nhóm phi hành gia du hành qua lỗ sâu đục gần Sao Thổ để tìm kiếm hành tinh mới cho nhân loại.',
        genre: ['Khoa học viễn tưởng', 'Phiêu lưu', 'Tâm lý'],
        duration: 169,
        releaseDate: new Date('2026-11-10'),
        status: 'now_showing',
        posterUrl: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=600&q=80',
        trailerUrl: 'https://www.youtube.com/embed/zSWdZVtXT7E',
        director: 'Christopher Nolan',
        cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'],
        ageRating: 'T13',
      },
      {
        title: 'Spider-Man: Du Hành Vũ Trụ Nhện',
        description:
          'Miles Morales bước vào Đa Vũ Trụ và gặp gỡ đội ngũ Người Nhện bảo vệ sự tồn tại của các thực tại song song trước hiểm họa mới.',
        genre: ['Hoạt hình', 'Hành động', 'Phiêu lưu'],
        duration: 140,
        releaseDate: new Date('2026-11-12'),
        status: 'now_showing',
        posterUrl: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=600&q=80',
        trailerUrl: 'https://www.youtube.com/embed/cqGjhVJWtEg',
        director: 'Joaquim Dos Santos',
        cast: ['Shameik Moore', 'Hailee Steinfeld', 'Oscar Isaac'],
        ageRating: 'K',
      },
      {
        title: 'Đào, Phở và Piano',
        description:
          'Bản hùng ca lãng mạn và bi tráng tái hiện cuộc chiến đấu bảo vệ Thủ đô Hà Nội trong 60 ngày đêm khói lửa mùa đông năm 1946.',
        genre: ['Lịch sử', 'Tâm lý', 'Chiến tranh'],
        duration: 100,
        releaseDate: new Date('2026-11-15'),
        status: 'now_showing',
        posterUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=600&q=80',
        trailerUrl: 'https://www.youtube.com/embed/qn1t_biQigc',
        director: 'Phi Tiến Sơn',
        cast: ['Doãn Quốc Đam', 'Cao Thùy Linh', 'Trần Lực'],
        ageRating: 'T13',
      },
      {
        title: 'Mai: Hành Trình Tìm Lại Yêu Thương',
        description:
          'Một câu chuyện sâu sắc về những khát khao hạnh phúc, định kiến xã hội và sự chữa lành giữa lòng Sài Gòn hiện đại.',
        genre: ['Tình cảm', 'Tâm lý'],
        duration: 131,
        releaseDate: new Date('2026-11-18'),
        status: 'now_showing',
        posterUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=600&q=80',
        trailerUrl: 'https://www.youtube.com/embed/Yz96EBNwMGw',
        director: 'Trấn Thành',
        cast: ['Phương Anh Đào', 'Tuấn Trần', 'Hồng Đào'],
        ageRating: 'T18',
      },
      {
        title: 'Avatar: Lửa Và Tro Tàn',
        description:
          'Gia tộc Jake Sully tiếp tục hành trình khám phá những vùng đất núi lửa bí ẩn trên hành tinh Pandora và đối mặt với tộc Người Tro.',
        genre: ['Khoa học viễn tưởng', 'Hành động', 'Phiêu lưu'],
        duration: 185,
        releaseDate: new Date('2026-12-19'),
        status: 'coming_soon',
        posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
        trailerUrl: 'https://www.youtube.com/embed/d9MyW72ELq0',
        director: 'James Cameron',
        cast: ['Sam Worthington', 'Zoe Saldaña', 'Sigourney Weaver'],
        ageRating: 'T13',
      },
      {
        title: 'The Batman: Phần II',
        description:
          'Hiệp sĩ Bóng Đêm trở lại thành phố Gotham để điều tra chuỗi vụ án bí ẩn liên quan đến hội đồng ngầm thao túng thành phố.',
        genre: ['Hành động', 'Tội phạm', 'Bí ẩn'],
        duration: 155,
        releaseDate: new Date('2026-12-25'),
        status: 'coming_soon',
        posterUrl: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?auto=format&fit=crop&w=600&q=80',
        trailerUrl: 'https://www.youtube.com/embed/mqqft2x_Aa4',
        director: 'Matt Reeves',
        cast: ['Robert Pattinson', 'Zoë Kravitz', 'Colin Farrell'],
        ageRating: 'T16',
      },
    ]);

    console.log('Đang tạo suất chiếu...');
    const now = new Date();
    const makeTime = (dayOffset, hour, minute) => {
      const d = new Date(now);
      d.setDate(d.getDate() + dayOffset);
      d.setHours(hour, minute, 0, 0);
      return d;
    };

    const showtimeSpecs = [
      // Hôm nay (dayOffset = 0) - các khung giờ tối để luôn đặt được vé ngay sau khi seed
      { movie: movies[0], room: rooms[1], start: makeTime(0, 19, 30), booked: ['D5', 'D6', 'E5', 'E6'] },
      { movie: movies[0], room: rooms[0], start: makeTime(0, 22, 15), booked: ['C3', 'C4'] },
      { movie: movies[1], room: rooms[0], start: makeTime(0, 18, 45), booked: ['D4', 'D5'] },
      { movie: movies[2], room: rooms[2], start: makeTime(0, 20, 0), booked: ['C4', 'C5', 'D4'] },
      { movie: movies[3], room: rooms[1], start: makeTime(0, 22, 30), booked: ['F6', 'F7'] },
      { movie: movies[4], room: rooms[2], start: makeTime(0, 23, 0), booked: [] },
      { movie: movies[5], room: rooms[0], start: makeTime(0, 21, 0), booked: ['E4', 'E5'] },

      // Ngày mai (dayOffset = 1)
      { movie: movies[0], room: rooms[1], start: makeTime(1, 14, 0), booked: ['D6', 'D7'] },
      { movie: movies[0], room: rooms[1], start: makeTime(1, 19, 30), booked: ['E6', 'E7', 'E8'] },
      { movie: movies[1], room: rooms[0], start: makeTime(1, 15, 30), booked: ['D3'] },
      { movie: movies[2], room: rooms[2], start: makeTime(1, 18, 0), booked: ['C2', 'C3'] },
      { movie: movies[3], room: rooms[0], start: makeTime(1, 19, 30), booked: ['E2', 'E3'] },
      { movie: movies[4], room: rooms[2], start: makeTime(1, 21, 15), booked: ['D1', 'D2'] },
      { movie: movies[5], room: rooms[1], start: makeTime(1, 22, 45), booked: [] },

      // Ngày kia (dayOffset = 2)
      { movie: movies[0], room: rooms[0], start: makeTime(2, 18, 0), booked: [] },
      { movie: movies[2], room: rooms[1], start: makeTime(2, 20, 0), booked: ['E5', 'E6'] },
      { movie: movies[3], room: rooms[2], start: makeTime(2, 17, 30), booked: [] },
      { movie: movies[5], room: rooms[0], start: makeTime(2, 21, 15), booked: [] },
    ];

    const showtimes = await Showtime.create(
      showtimeSpecs.map((item) => ({
        movie: item.movie._id,
        room: item.room._id,
        startTime: item.start,
        endTime: new Date(item.start.getTime() + (item.movie.duration + 15) * 60000),
        bookedSeats: item.booked,
      }))
    );

    console.log('Đang tạo dữ liệu đặt vé mẫu cho thống kê doanh thu...');
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    const oneDayAgo = new Date(Date.now() - 1 * 24 * 60 * 60 * 1000);

    await Booking.create([
      {
        bookingCode: 'CMX-88219A',
        user: member1._id,
        showtime: showtimes[0]._id,
        seats: [
          { seatCode: 'D5', type: 'vip', price: 140000 },
          { seatCode: 'D6', type: 'vip', price: 140000 },
        ],
        totalPrice: 280000,
        status: 'confirmed',
        createdAt: twoDaysAgo,
      },
      {
        bookingCode: 'CMX-77412B',
        user: member2._id,
        showtime: showtimes[0]._id,
        seats: [
          { seatCode: 'E5', type: 'vip', price: 140000 },
          { seatCode: 'E6', type: 'vip', price: 140000 },
        ],
        totalPrice: 280000,
        status: 'confirmed',
        createdAt: oneDayAgo,
      },
      {
        bookingCode: 'CMX-55109C',
        user: member1._id,
        showtime: showtimes[2]._id,
        seats: [
          { seatCode: 'D4', type: 'vip', price: 95000 },
          { seatCode: 'D5', type: 'vip', price: 95000 },
        ],
        totalPrice: 190000,
        status: 'confirmed',
        createdAt: oneDayAgo,
      },
      {
        bookingCode: 'CMX-33901D',
        user: member2._id,
        showtime: showtimes[3]._id,
        seats: [
          { seatCode: 'C4', type: 'vip', price: 105000 },
          { seatCode: 'C5', type: 'vip', price: 105000 },
          { seatCode: 'D4', type: 'vip', price: 105000 },
        ],
        totalPrice: 315000,
        status: 'confirmed',
        createdAt: new Date(),
      },
      {
        bookingCode: 'CMX-11942E',
        user: member1._id,
        showtime: showtimes[6]._id,
        seats: [
          { seatCode: 'E4', type: 'vip', price: 95000 },
          { seatCode: 'E5', type: 'vip', price: 95000 },
        ],
        totalPrice: 190000,
        status: 'confirmed',
        createdAt: new Date(),
      },
    ]);

    console.log('====================================================');
    console.log('SEED DỮ LIỆU THÀNH CÔNG!');
    console.log('Tài khoản Admin : admin@cinemax.vn / Admin@123');
    console.log('Tài khoản Member: nguyenvana@gmail.com / 123456');
    console.log('Tài khoản Member: tranthib@gmail.com / 123456');
    console.log('====================================================');
    process.exit(0);
  } catch (error) {
    console.error('Lỗi khi chạy seed:', error);
    process.exit(1);
  }
};

seedData();
