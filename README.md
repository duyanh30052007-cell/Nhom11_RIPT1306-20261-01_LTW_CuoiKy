# CineMax - Hệ Thống Đặt Vé Xem Phim Trực Tuyến (Đề tài 1 - Bài tập lớn cuối kỳ Lập trình Web)

Ứng dụng web full-stack đặt vé xem phim trực tuyến xây dựng theo kiến trúc **MERN Stack** (MongoDB, Express.js, React + Vite, Node.js), đáp ứng đầy đủ 9 nhóm yêu cầu kỹ thuật chung và toàn bộ yêu cầu riêng của **Đề 1: Đặt vé xem phim**.

---

## 1. Cấu trúc thư mục

```text
Nhom01_LTW_CuoiKy/
├── client/                 # Frontend React (Vite + Tailwind CSS + Redux Toolkit + Context API)
│   ├── src/
│   │   ├── api/            # Cấu hình Axios & interceptor đính kèm JWT
│   │   ├── components/     # 19 component tái sử dụng (layout, common, movies, booking, admin)
│   │   ├── context/        # AuthContext (xác thực) & ThemeContext (giao diện Sáng/Tối)
│   │   ├── hooks/          # Custom hooks: useDebounce, useLocalStorage, useFetch
│   │   ├── pages/          # Các trang Public, Member và Admin
│   │   ├── store/          # Redux Toolkit store & seatSlice (quản lý ghế đang chọn)
│   │   └── utils/          # Hàm định dạng tiền tệ, ngày giờ, tên hàng ghế
└── server/                 # Backend REST API (Node.js + Express + Mongoose + JWT)
    ├── seed.js             # Script khởi tạo dữ liệu mẫu (Users, Rooms, Movies, Showtimes, Bookings)
    ├── server.js           # Entry point Express server
    └── src/
        ├── config/         # Kết nối MongoDB
        ├── controllers/    # Xử lý nghiệp vụ (chống đặt trùng ghế 409, chống trùng lịch chiếu, Aggregation)
        ├── middleware/     # Xác thực JWT, phân quyền Admin/Member, validate dữ liệu, xử lý lỗi tập trung
        ├── models/         # 5 Mongoose schemas có liên kết ObjectId (User, Movie, Room, Showtime, Booking)
        └── routes/         # Định tuyến RESTful chuẩn danh từ số nhiều
```

---

## 2. Yêu cầu môi trường

- **Node.js**: phiên bản `>= 18.x`
- **MongoDB**: MongoDB Community Server chạy local tại `mongodb://127.0.0.1:27017` (hoặc MongoDB Atlas URI)
- **VS Code** (khuyến nghị cài extension *ES7+ React/Redux/React-Native snippets* và *Tailwind CSS IntelliSense*)

---

## 3. Hướng dẫn cài đặt và chạy dự án trên VS Code

Mở thư mục `Nhom01_LTW_CuoiKy` trong **VS Code**, mở 2 cửa sổ Terminal song song:

### Bước 1: Cài đặt & chạy Backend (`server`)

```bash
cd server
npm install
```

Kiểm tra file `server/.env` (đã tạo sẵn cấu hình mặc định):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/cinemax_db
JWT_SECRET=cinemax_super_secret_jwt_key_2026
JWT_EXPIRES_IN=7d
```

Chạy script **Seed dữ liệu mẫu** (tạo sẵn tài khoản, phim, phòng chiếu, suất chiếu và doanh thu mẫu):
```bash
npm run seed
```

Khởi động server backend:
```bash
npm run dev
```
> Backend chạy tại: `http://localhost:5000`

---

### Bước 2: Cài đặt & chạy Frontend (`client`)

Mở Terminal thứ 2:
```bash
cd client
npm install
npm run dev
```
> Frontend chạy tại: `http://localhost:5173`

---

## 4. Tài khoản Demo (được tạo tự động từ `npm run seed`)

| Vai trò | Email | Mật khẩu | Quyền hạn chính |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@cinemax.vn` | `Admin@123` | Quản lý Phim, Phòng chiếu, Suất chiếu (chặn trùng giờ), Thống kê doanh thu (Aggregation Pipeline) |
| **Thành viên 1** | `nguyenvana@gmail.com` | `123456` | Chọn suất, chọn ghế trên sơ đồ động (tối đa 8 ghế, đếm ngược 5 phút), đặt vé, xem lịch sử & hủy vé trước 2 tiếng |
| **Thành viên 2** | `tranthib@gmail.com` | `123456` | Dùng để mở tab ẩn danh test tính năng **chống đặt trùng ghế (HTTP 409 Conflict)** |
| **Khách** | *(Không cần đăng nhập)* | — | Xem phim đang chiếu/sắp chiếu, tìm kiếm debounce, lọc thể loại & ngày chiếu, xem trailer YouTube |

**Mã giảm giá dùng thử khi đặt vé:** `GIAM20` (giảm 20%) hoặc `SINHVIEN` (giảm 15.000đ).

---

## 5. Điểm nhấn kỹ thuật đã triển khai

1. **Sơ đồ ghế động & Redux Toolkit**: Sơ đồ ghế sinh tự động theo số hàng (`rows`), số cột (`cols`) và danh sách hàng VIP (`vipRows`) của từng phòng; danh sách ghế đang chọn quản lý qua `seatSlice` (Redux Toolkit); tổng tiền tính tối ưu bằng `useMemo`.
2. **Chống đặt trùng ghế nguyên tử (HTTP 409)**: Backend sử dụng `Showtime.findOneAndUpdate` với điều kiện `bookedSeats: { $nin: seatCodes }` để đảm bảo 2 người bấm đặt cùng một ghế tại cùng thời điểm thì người sau nhận ngay mã `409 Conflict` kèm tên ghế bị trùng.
3. **Đồng hồ giữ ghế 5 phút**: Dùng `useEffect` + `setInterval` có hàm dọn dẹp (`cleanup`); khi hết 5 phút tự động xóa ghế đã chọn trong Redux và điều hướng về trang chi tiết phim bằng `useNavigate`.
4. **Chống tạo suất chiếu chồng giờ**: Khi Admin thêm/sửa suất chiếu trong cùng một phòng, server kiểm tra giao thoa khoảng thời gian `[startTime, endTime]` và từ chối nếu bị trùng.
5. **Thống kê doanh thu bằng MongoDB Aggregation Pipeline**: Nhóm dữ liệu (`$group`, `$lookup`, `$unwind`) tính doanh thu và số vé bán ra theo từng phim và theo từng ngày.
6. **Tính năng nâng cao**: Tích hợp mã QR trên vé điện tử, áp dụng mã giảm giá và chuyển đổi giao diện Sáng/Tối (Dark Mode).
