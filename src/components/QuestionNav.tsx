import { cn } from '@/lib/utils';
import type { StudentAnswer } from '@/types/quiz';

interface QuestionNavProps {
  totalQuestions: number;
  currentQuestion: number;
  answers: StudentAnswer[];
  onNavigate: (index: number) => void;
}

export function QuestionNav({ totalQuestions, currentQuestion, answers, onNavigate }: QuestionNavProps) {
  return (
    <div className="flex flex-wrap gap-2 p-4 bg-card rounded-lg border border-border">
      {Array.from({ length: totalQuestions }, (_, i) => {
        const answer = answers[i];
        const isAnswered = answer?.selectedOptionId !== null;
        const isCurrent = i === currentQuestion;
        
        return (
          <button
            key={i}
            onClick={() => onNavigate(i)}
            className={cn(
              "w-10 h-10 rounded-lg font-semibold text-sm transition-all duration-200",
              isCurrent && "ring-2 ring-primary ring-offset-2",
              isAnswered && !isCurrent && "bg-success text-success-foreground",
              !isAnswered && !isCurrent && "bg-secondary text-secondary-foreground hover:bg-secondary/80",
              isCurrent && isAnswered && "bg-success text-success-foreground",
              isCurrent && !isAnswered && "bg-primary text-primary-foreground"
            )}
          >
            {i + 1}
          </button>
        );
      })}
    </div>
  );
}
