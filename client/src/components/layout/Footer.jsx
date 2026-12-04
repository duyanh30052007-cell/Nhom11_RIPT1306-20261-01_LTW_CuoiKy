import { Film } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
          <Film className="w-4 h-4 text-rose-600" />
          <span>CineMax Cinema Booking</span>
        </div>
        <p>© 2026 Bài tập lớn cuối kỳ - Học phần Lập trình Web (Đề tài 1: Đặt vé xem phim).</p>
      </div>
    </footer>
  );
};

export default Footer;
