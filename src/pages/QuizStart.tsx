import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, FileQuestion, AlertTriangle, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useQuiz } from '@/context/QuizContext';
import { getQuizStatus, formatTime } from '@/lib/quiz-utils';
import { StatusBadge } from '@/components/StatusBadge';
import { toast } from '@/hooks/use-toast';

const QuizStart = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { getQuizById, getStudentAttemptCount } = useQuiz();
  
  const [studentId, setStudentId] = useState('');
  const [studentName, setStudentName] = useState('');

  const quiz = getQuizById(quizId || '');

  if (!quiz) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Quiz not found</h1>
          <Button onClick={() => navigate('/')}>Go Home</Button>
        </div>
      </div>
    );
  }

  const status = getQuizStatus(quiz);
  const totalPoints = quiz.questions.reduce((sum, q) => sum + q.points, 0);

  const handleStart = () => {
    if (quiz.settings.requireStudentId && !studentId.trim()) {
      toast({ title: "Student ID required", variant: "destructive" });
      return;
    }
    if (quiz.settings.requireStudentName && !studentName.trim()) {
      toast({ title: "Student name required", variant: "destructive" });
      return;
    }

    const attemptCount = getStudentAttemptCount(quiz.id, studentId || 'anonymous');
    if (attemptCount >= quiz.schedule.attemptLimit) {
      toast({ 
        title: "Attempt limit reached", 
        description: `You have used all ${quiz.schedule.attemptLimit} attempts for this quiz.`,
        variant: "destructive" 
      });
      return;
    }

    // Store student info in session for the quiz
    sessionStorage.setItem('quizStudent', JSON.stringify({
      studentId: studentId || 'anonymous',
      studentName: studentName || 'Anonymous'
    }));

    navigate(`/quiz/${quiz.id}/take`);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-lg mx-auto px-4 py-8">
        {/* Header */}
        <button 
          onClick={() => navigate('/enter-code')}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </button>

        {/* Quiz Info Card */}
        <div className="bg-card rounded-xl border border-border p-6 mb-6 card-shadow">
          <div className="flex items-center gap-2 mb-4">
            <StatusBadge status={status} />
            <span className="text-sm font-mono text-muted-foreground">{quiz.code}</span>
          </div>
          
          <h1 className="text-2xl font-bold text-foreground mb-2">{quiz.title}</h1>
          {quiz.description && (
            <p className="text-muted-foreground mb-4">{quiz.description}</p>
          )}

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
            <div className="flex items-center gap-2">
              <FileQuestion className="w-5 h-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Questions</p>
                <p className="font-semibold text-foreground">
                  {quiz.settings.questionsPerAttempt || quiz.questions.length}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Time Limit</p>
                <p className="font-semibold text-foreground">{quiz.schedule.timeLimit} min</p>
              </div>
            </div>
          </div>
        </div>

        {/* Warning if limited attempts */}
        {quiz.schedule.attemptLimit > 0 && (
          <div className="bg-warning/10 border border-warning/30 rounded-xl p-4 mb-6 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-foreground">Limited Attempts</p>
              <p className="text-sm text-muted-foreground">
                You have {quiz.schedule.attemptLimit} attempt(s) for this quiz. Make sure you're ready before starting.
              </p>
            </div>
          </div>
        )}

        {/* Student Info Form */}
        <div className="bg-card rounded-xl border border-border p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-primary" />
            <h2 className="font-semibold text-foreground">Student Information</h2>
          </div>
          
          <div className="space-y-4">
            {quiz.settings.requireStudentId && (
              <div>
                <Label htmlFor="studentId">Student ID *</Label>
                <Input
                  id="studentId"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="Enter your student ID"
                  className="mt-1"
                />
              </div>
            )}
            {quiz.settings.requireStudentName && (
              <div>
                <Label htmlFor="studentName">Full Name *</Label>
                <Input
                  id="studentName"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter your full name"
                  className="mt-1"
                />
              </div>
            )}
          </div>
        </div>

        {/* Start Button */}
        <Button 
          onClick={handleStart} 
          size="lg" 
          className="w-full"
          disabled={status !== 'active'}
        >
          Start Quiz
        </Button>

        {status !== 'active' && (
          <p className="text-center text-sm text-muted-foreground mt-4">
            This quiz is not currently available.
          </p>
        )}
      </div>
    </div>
  );
};

export default QuizStart;
