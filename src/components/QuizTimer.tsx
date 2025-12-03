import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { formatTime } from '@/lib/quiz-utils';
import { cn } from '@/lib/utils';

interface QuizTimerProps {
  totalSeconds: number;
  onTimeUp: () => void;
  isPaused?: boolean;
}

export function QuizTimer({ totalSeconds, onTimeUp, isPaused = false }: QuizTimerProps) {
  const [remainingSeconds, setRemainingSeconds] = useState(totalSeconds);

  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setRemainingSeconds(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          onTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [onTimeUp, isPaused]);

  const percentage = (remainingSeconds / totalSeconds) * 100;
  const isWarning = remainingSeconds <= totalSeconds * 0.25 && remainingSeconds > totalSeconds * 0.1;
  const isDanger = remainingSeconds <= totalSeconds * 0.1;

  return (
    <div className={cn(
      "flex items-center gap-2 px-4 py-2 rounded-lg border-2 font-mono text-lg font-semibold transition-all duration-300",
      isDanger && "border-destructive bg-destructive/10 text-destructive animate-pulse",
      isWarning && "border-warning bg-warning/10 text-warning",
      !isWarning && !isDanger && "border-border bg-card text-foreground"
    )}>
      <Clock className={cn(
        "w-5 h-5",
        isDanger && "animate-pulse"
      )} />
      <span>{formatTime(remainingSeconds)}</span>
      <div className="w-20 h-2 bg-secondary rounded-full overflow-hidden">
        <div 
          className={cn(
            "h-full transition-all duration-1000 rounded-full",
            isDanger && "bg-destructive",
            isWarning && "bg-warning",
            !isWarning && !isDanger && "bg-primary"
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
