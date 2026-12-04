import { useState, useEffect, useRef } from 'react';
import { Timer } from 'lucide-react';

const CountdownTimer = ({ durationSeconds = 300, onExpire }) => {
  const [secondsLeft, setSecondsLeft] = useState(durationSeconds);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalId);
          onExpireRef.current?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');
  const isUrgent = secondsLeft <= 60;

  return (
    <div
      className={`flex items-center gap-2 px-4 py-2 rounded-xl border font-mono text-sm font-bold ${
        isUrgent
          ? 'bg-rose-600/15 border-rose-500 text-rose-600 dark:text-rose-400 animate-pulse'
          : 'bg-amber-500/10 border-amber-500/40 text-amber-600 dark:text-amber-400'
      }`}
    >
      <Timer className="w-4 h-4" />
      <span>Thời gian giữ ghế:</span>
      <span className="text-base">
        {minutes}:{seconds}
      </span>
    </div>
  );
};

export default CountdownTimer;
