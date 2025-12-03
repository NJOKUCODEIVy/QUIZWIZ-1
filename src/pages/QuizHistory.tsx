import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Trophy, FileQuestion } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useQuiz } from '@/context/QuizContext';
import { formatDate } from '@/lib/quiz-utils';
import { cn } from '@/lib/utils';

const QuizHistory = () => {
  const navigate = useNavigate();
  const { attempts, getQuizById } = useQuiz();

  // Sort by most recent
  const sortedAttempts = [...attempts].sort(
    (a, b) => new Date(b.completedAt || b.startedAt).getTime() - new Date(a.completedAt || a.startedAt).getTime()
  );

  const getGradeColor = (percentage: number) => {
    if (percentage >= 70) return 'text-success';
    if (percentage >= 50) return 'text-warning';
    return 'text-destructive';
  };

  const getGradeBg = (percentage: number) => {
    if (percentage >= 70) return 'bg-success';
    if (percentage >= 50) return 'bg-warning';
    return 'bg-destructive';
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-accent flex items-center justify-center">
          <Trophy className="w-6 h-6 text-accent-foreground" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Quiz History</h1>
          <p className="text-muted-foreground">Your completed quizzes and scores</p>
        </div>
      </div>

      {sortedAttempts.length === 0 ? (
        <div className="bg-card rounded-2xl border border-border p-8 sm:p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <FileQuestion className="w-8 h-8 text-primary" />
          </div>
          <h3 className="font-semibold text-foreground mb-2">No quiz history yet</h3>
          <p className="text-muted-foreground mb-4">
            Complete a quiz to see your results here
          </p>
          <Button onClick={() => navigate('/enter-code')}>
            Take a Quiz
          </Button>
        </div>
      ) : (
        <div className="grid gap-4">
          {sortedAttempts.map((attempt, index) => {
            const quiz = getQuizById(attempt.quizId);
            
            return (
              <div
                key={attempt.id}
                className="bg-card rounded-2xl border border-border p-4 sm:p-6 hover:shadow-lg transition-all duration-200 animate-fade-in"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground text-lg mb-2">
                      {quiz?.title || 'Unknown Quiz'}
                    </h3>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4" />
                        {formatDate(attempt.completedAt || attempt.startedAt)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4" />
                        {Math.floor(attempt.timeSpent / 60)}m {attempt.timeSpent % 60}s
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className={cn(
                        "text-3xl font-bold",
                        getGradeColor(attempt.percentage)
                      )}>
                        {attempt.percentage}%
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {attempt.score}/{attempt.totalPoints} pts
                      </p>
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-4 h-2 bg-secondary rounded-full overflow-hidden">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      getGradeBg(attempt.percentage)
                    )}
                    style={{ width: `${attempt.percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default QuizHistory;
