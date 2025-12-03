import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Home, RotateCcw, Trophy, Target, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useQuiz } from '@/context/QuizContext';
import { cn } from '@/lib/utils';

const QuizResults = () => {
  const { quizId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { getQuizById, getAttemptsByQuiz } = useQuiz();

  const quiz = getQuizById(quizId || '');
  const state = location.state as { 
    score: number; 
    totalPoints: number; 
    percentage: number;
    showAnswers: boolean;
    showResults: boolean;
  } | null;

  if (!quiz || !state) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Results not available</h1>
          <Button onClick={() => navigate('/')}>Go Home</Button>
        </div>
      </div>
    );
  }

  const { score, totalPoints, percentage, showResults } = state;
  
  const getGrade = (pct: number) => {
    if (pct >= 90) return { letter: 'A', color: 'text-success', bg: 'bg-success/10' };
    if (pct >= 80) return { letter: 'B', color: 'text-success', bg: 'bg-success/10' };
    if (pct >= 70) return { letter: 'C', color: 'text-warning', bg: 'bg-warning/10' };
    if (pct >= 60) return { letter: 'D', color: 'text-warning', bg: 'bg-warning/10' };
    return { letter: 'F', color: 'text-destructive', bg: 'bg-destructive/10' };
  };

  const grade = getGrade(percentage);

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-lg mx-auto px-4 py-8">
        {/* Success Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="w-20 h-20 rounded-full bg-success/10 mx-auto mb-4 flex items-center justify-center">
            <Trophy className="w-10 h-10 text-success" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Quiz Completed!</h1>
          <p className="text-muted-foreground">{quiz.title}</p>
        </div>

        {showResults ? (
          <>
            {/* Score Card */}
            <div className="bg-card rounded-xl border border-border p-6 mb-6 card-shadow animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <div className="text-center">
                <div className={cn(
                  "inline-flex items-center justify-center w-24 h-24 rounded-full mb-4",
                  grade.bg
                )}>
                  <span className={cn("text-4xl font-bold", grade.color)}>
                    {grade.letter}
                  </span>
                </div>
                <p className="text-4xl font-bold text-foreground mb-1">{percentage}%</p>
                <p className="text-muted-foreground">
                  {score} out of {totalPoints} points
                </p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-border">
                <div className="text-center">
                  <Target className="w-6 h-6 mx-auto text-primary mb-2" />
                  <p className="text-lg font-semibold text-foreground">{score}</p>
                  <p className="text-xs text-muted-foreground">Score</p>
                </div>
                <div className="text-center">
                  <CheckCircle2 className="w-6 h-6 mx-auto text-success mb-2" />
                  <p className="text-lg font-semibold text-foreground">
                    {Math.round((score / totalPoints) * quiz.questions.length)}
                  </p>
                  <p className="text-xs text-muted-foreground">Correct</p>
                </div>
                <div className="text-center">
                  <XCircle className="w-6 h-6 mx-auto text-destructive mb-2" />
                  <p className="text-lg font-semibold text-foreground">
                    {quiz.questions.length - Math.round((score / totalPoints) * quiz.questions.length)}
                  </p>
                  <p className="text-xs text-muted-foreground">Incorrect</p>
                </div>
              </div>
            </div>

            {/* Performance Message */}
            <div className={cn(
              "p-4 rounded-xl mb-6 animate-fade-in",
              percentage >= 70 ? "bg-success/10 border border-success/30" : "bg-warning/10 border border-warning/30"
            )} style={{ animationDelay: '0.2s' }}>
              <p className="text-center text-foreground">
                {percentage >= 90 && "🎉 Excellent work! You've mastered this material!"}
                {percentage >= 70 && percentage < 90 && "👍 Good job! You have a solid understanding."}
                {percentage >= 50 && percentage < 70 && "📚 Keep studying! You're getting there."}
                {percentage < 50 && "💪 Don't give up! Review the material and try again."}
              </p>
            </div>
          </>
        ) : (
          <div className="bg-card rounded-xl border border-border p-6 mb-6 card-shadow text-center">
            <CheckCircle2 className="w-12 h-12 mx-auto text-success mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">Submission Received</h2>
            <p className="text-muted-foreground">
              Your answers have been recorded. Results will be available once the instructor releases them.
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-3 animate-fade-in" style={{ animationDelay: '0.3s' }}>
          <Button onClick={() => navigate('/')} className="w-full gap-2">
            <Home className="w-4 h-4" />
            Back to Home
          </Button>
          <Button onClick={() => navigate('/history')} variant="outline" className="w-full gap-2">
            <Clock className="w-4 h-4" />
            View Quiz History
          </Button>
        </div>
      </div>
    </div>
  );
};

export default QuizResults;
