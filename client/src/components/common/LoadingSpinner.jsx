const LoadingSpinner = ({ text = 'Đang tải dữ liệu...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <div className="w-10 h-10 border-4 border-rose-600 border-t-transparent rounded-full animate-spin" />
      <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{text}</p>
    </div>
  );
};

export default LoadingSpinner;
