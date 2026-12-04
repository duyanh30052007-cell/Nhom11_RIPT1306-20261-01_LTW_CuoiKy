import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Film, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import AlertMessage from '../../components/common/AlertMessage';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname || '/';

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!formData.email.trim()) nextErrors.email = 'Vui lòng nhập địa chỉ email';
    if (!formData.password) nextErrors.password = 'Vui lòng nhập mật khẩu';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const loggedInUser = await login(formData.email, formData.password);
      if (loggedInUser.role === 'admin' && redirectPath === '/') {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectPath, { replace: true });
      }
    } catch (err) {
      setApiError(err.message || 'Đăng nhập thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email, password) => {
    setFormData({ email, password });
    setErrors({});
    setApiError('');
  };

  return (
    <div className="max-w-md mx-auto py-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-rose-600 text-white flex items-center justify-center mx-auto">
            <Film className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold">Đăng Nhập CineMax</h1>
          <p className="text-sm text-slate-500">Đăng nhập để đặt vé và quản lý lịch sử xem phim</p>
        </div>

        <AlertMessage type="error" message={apiError} onClose={() => setApiError('')} />

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-semibold mb-1">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="nguyenvana@gmail.com"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-semibold mb-1">
              Mật khẩu
            </label>
            <input
              id="login-password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="••••••"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            {errors.password && <p className="text-xs text-rose-500 mt-1">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 transition"
          >
            <LogIn className="w-4 h-4" />
            {submitting ? 'Đang đăng nhập...' : 'Đăng Nhập'}
          </button>
        </form>

        {/* Nút điền nhanh tài khoản Demo */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-xs font-semibold text-slate-500 text-center">
            Điền nhanh tài khoản Demo:
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('nguyenvana@gmail.com', '123456')}
              className="py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Thành viên (Member)
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@cinemax.vn', 'Admin@123')}
              className="py-2 px-3 rounded-xl border border-amber-400/60 text-amber-600 dark:text-amber-400 text-xs font-semibold hover:bg-amber-500/10 transition"
            >
              Quản trị viên (Admin)
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-slate-500">
          Chưa có tài khoản?{' '}
          <Link to="/register" className="text-rose-600 font-semibold hover:underline">
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
