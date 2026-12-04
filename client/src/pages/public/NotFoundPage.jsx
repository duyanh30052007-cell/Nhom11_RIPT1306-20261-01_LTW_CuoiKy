import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="text-center py-20 space-y-4">
      <p className="text-7xl font-black text-rose-600">404</p>
      <h1 className="text-2xl font-extrabold">Không Tìm Thấy Trang</h1>
      <p className="text-sm text-slate-500 max-w-md mx-auto">
        Đường dẫn bạn truy cập không tồn tại hoặc đã bị di chuyển.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition"
      >
        <Home className="w-4 h-4" />
        Về Trang Chủ
      </Link>
    </div>
  );
};

export default NotFoundPage;
