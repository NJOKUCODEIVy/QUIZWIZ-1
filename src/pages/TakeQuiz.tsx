import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Flag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useQuiz } from '@/context/QuizContext';
import { QuizTimer } from '@/components/QuizTimer';
import { QuestionNav } from '@/components/QuestionNav';
import { prepareQuizQuestions, calculateScore, generateId } from '@/lib/quiz-utils';
import { QuizQuestion, StudentAnswer } from '@/types/quiz';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

const TakeQuiz = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { getQuizById, addAttempt } = useQuiz();
  
  const quiz = getQuizById(quizId || '');
  
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<StudentAnswer[]>([]);
  const [startTime] = useState(new Date());
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get student info from session
  const studentInfo = JSON.parse(sessionStorage.getItem('quizStudent') || '{}');

  useEffect(() => {
    if (quiz) {
      const preparedQuestions = prepareQuizQuestions(quiz);
      setQuestions(preparedQuestions);
      setAnswers(preparedQuestions.map(q => ({
        questionId: q.id,
        selectedOptionId: null,
        timeSpent: 0
      })));
    }
  }, [quiz]);

  // Prevent copy/paste if enabled
  useEffect(() => {
    if (quiz?.settings.preventCopyPaste) {
      const handleCopy = (e: ClipboardEvent) => {
        e.preventDefault();
        toast({ title: "Copy disabled", description: "Copying is not allowed during the quiz", variant: "destructive" });
      };
      const handlePaste = (e: ClipboardEvent) => {
        e.preventDefault();
        toast({ title: "Paste disabled", description: "Pasting is not allowed during the quiz", variant: "destructive" });
      };
      
      document.addEventListener('copy', handleCopy);
      document.addEventListener('paste', handlePaste);
      
      return () => {
        document.removeEventListener('copy', handleCopy);
        document.removeEventListener('paste', handlePaste);
      };
    }
  }, [quiz?.settings.preventCopyPaste]);

  const handleSubmit = useCallback(() => {
    if (isSubmitting || !quiz) return;
    setIsSubmitting(true);

    const timeSpent = Math.round((Date.now() - startTime.getTime()) / 1000);
    const { score, totalPoints, percentage } = calculateScore(questions, answers);

    const attempt = {
      quizId: quiz.id,
      studentId: studentInfo.studentId || 'anonymous',
      studentName: studentInfo.studentName || 'Anonymous',
      answers,
      score,
      totalPoints,
      percentage,
      startedAt: startTime.toISOString(),
      completedAt: new Date().toISOString(),
      timeSpent
    };

    addAttempt(attempt);

    // Clear session storage
    sessionStorage.removeItem('quizStudent');

    navigate(`/quiz/${quiz.id}/results`, { 
      state: { 
        score, 
        totalPoints, 
        percentage,
        showAnswers: quiz.settings.showCorrectAnswers,
        showResults: quiz.settings.showResultsImmediately
      } 
    });
  }, [isSubmitting, quiz, questions, answers, startTime, studentInfo, addAttempt, navigate]);

  const selectOption = (optionId: string) => {
    const timeSpent = Math.round((Date.now() - questionStartTime) / 1000);
    
    setAnswers(prev => prev.map((a, i) => 
      i === currentIndex 
        ? { ...a, selectedOptionId: optionId, timeSpent: a.timeSpent + timeSpent }
        : a
    ));
    setQuestionStartTime(Date.now());
  };

  const goToQuestion = (index: number) => {
    // Record time spent on current question
    const timeSpent = Math.round((Date.now() - questionStartTime) / 1000);
    setAnswers(prev => prev.map((a, i) => 
      i === currentIndex 
        ? { ...a, timeSpent: a.timeSpent + timeSpent }
        : a
    ));
    setQuestionStartTime(Date.now());
    setCurrentIndex(index);
  };

  if (!quiz || questions.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Loading quiz...</h1>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const currentAnswer = answers[currentIndex];
  const answeredCount = answers.filter(a => a.selectedOptionId !== null).length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 bg-background/95 backdrop-blur border-b border-border z-10">
        <div className="container max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-semibold text-foreground truncate">{quiz.title}</h1>
              <p className="text-sm text-muted-foreground">
                Question {currentIndex + 1} of {questions.length}
              </p>
            </div>
            <QuizTimer 
              totalSeconds={quiz.schedule.timeLimit * 60} 
              onTimeUp={handleSubmit}
            />
          </div>
        </div>
      </header>

      <div className="container max-w-4xl mx-auto px-4 py-6">
        <div className="grid md:grid-cols-[1fr,200px] gap-6">
          {/* Main Question Area */}
          <div className="space-y-6">
            {/* Question */}
            <div className="bg-card rounded-xl border border-border p-6 card-shadow">
              <div className="flex items-center gap-2 mb-4">
                <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-semibold">
                  Q{currentIndex + 1}
                </span>
                <span className="text-sm text-muted-foreground">
                  {currentQuestion.points} point{currentQuestion.points !== 1 ? 's' : ''}
                </span>
              </div>
              <p className="text-lg text-foreground">{currentQuestion.text}</p>
            </div>

            {/* Options */}
            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={option.id}
                  onClick={() => selectOption(option.id)}
                  className={cn(
                    "w-full p-4 rounded-xl border-2 text-left transition-all duration-200",
                    currentAnswer?.selectedOptionId === option.id
                      ? "border-primary bg-primary/5 shadow-md"
                      : "border-border bg-card hover:border-primary/50 hover:bg-secondary/30"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors",
                      currentAnswer?.selectedOptionId === option.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground"
                    )}>
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="text-foreground">{option.text}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between pt-4">
              <Button
                variant="outline"
                onClick={() => goToQuestion(currentIndex - 1)}
                disabled={currentIndex === 0}
                className="gap-2"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </Button>
              
              {currentIndex === questions.length - 1 ? (
                <Button onClick={handleSubmit} variant="success" className="gap-2">
                  <Flag className="w-4 h-4" />
                  Submit Quiz
                </Button>
              ) : (
                <Button
                  onClick={() => goToQuestion(currentIndex + 1)}
                  className="gap-2"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Sidebar - Question Navigation */}
          <div className="hidden md:block">
            <div className="sticky top-24">
              <h3 className="font-semibold text-foreground mb-3">Questions</h3>
              <QuestionNav
                totalQuestions={questions.length}
                currentQuestion={currentIndex}
                answers={answers}
                onNavigate={goToQuestion}
              />
              <div className="mt-4 p-3 bg-secondary/50 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">{answeredCount}</span> of {questions.length} answered
                </p>
              </div>
              <Button 
                onClick={handleSubmit} 
                variant="outline" 
                className="w-full mt-4 gap-2"
              >
                <Flag className="w-4 h-4" />
                Submit Quiz
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TakeQuiz;
