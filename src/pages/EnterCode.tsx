import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HelpCircle, KeyRound } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { useQuiz } from '../context/QuizContext';
import { toast } from '../hooks/use-toast';
import { getQuizStatus } from '../lib/quiz-utils';

const EnterCode = () => {
  const navigate = useNavigate();
  const { getQuizByCode } = useQuiz();
  const [code, setCode] = useState('');

  const formatCode = (value: string) => {
    // Remove all non-alphanumeric characters
    const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    
    // Add hyphen after 3 characters
    if (cleaned.length > 3) {
      return cleaned.slice(0, 3) + '-' + cleaned.slice(3, 6);
    }
    return cleaned;
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCode(e.target.value);
    if (formatted.length <= 7) {
      setCode(formatted);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (code.length !== 7) {
      toast({
        title: "Invalid code format",
        description: "Please enter a valid quiz code (e.g., 123-ABC)",
        variant: "destructive"
      });
      return;
    }

    const quiz = getQuizByCode(code);
    
    if (!quiz) {
      toast({
        title: "Quiz not found",
        description: "No quiz found with this code. Please check and try again.",
        variant: "destructive"
      });
      return;
    }

    const status = getQuizStatus(quiz);
    
    if (status === 'draft') {
      toast({
        title: "Quiz not available",
        description: "This quiz is not yet published.",
        variant: "destructive"
      });
      return;
    }

    if (status === 'scheduled') {
      toast({
        title: "Quiz not open yet",
        description: `This quiz opens on ${new Date(quiz.schedule.openDate!).toLocaleString()}`,
        variant: "destructive"
      });
      return;
    }

    if (status === 'closed') {
      toast({
        title: "Quiz closed",
        description: "This quiz is no longer accepting submissions.",
        variant: "destructive"
      });
      return;
    }

    navigate(`/quiz/${quiz.id}/start`);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-[calc(100vh-4rem)] lg:min-h-screen">
      <div className="w-full max-w-md">
        <div className="text-center mb-8 animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-primary mx-auto mb-4 flex items-center justify-center shadow-lg shadow-primary/25">
            <KeyRound className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">Enter Quiz Code</h1>
          <p className="text-muted-foreground">
            Enter the unique code provided by your instructor to access the quiz
          </p>
        </div>

        {/* Code Input */}
        <form onSubmit={handleSubmit} className="space-y-4 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="relative">
            <Input
              type="text"
              value={code}
              onChange={handleCodeChange}
              placeholder="XXX-XXX"
              className="text-center text-2xl sm:text-3xl tracking-widest font-mono h-16 sm:h-20 border-2"
              autoFocus
            />
          </div>
          <p className="text-sm text-muted-foreground text-center">
            Format: XXX-XXX (e.g., 125-ABC)
          </p>
          
          <Button 
            type="submit" 
            className="w-full h-12 text-base" 
           
            disabled={code.length !== 7}
          >
            Start Quiz
          </Button>
        </form>

        {/* Info Card */}
        <div className="mt-8 p-4 sm:p-6 bg-card rounded-2xl border border-border animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">How it works</h3>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-secondary flex items-center justify-center text-xs shrink-0 mt-0.5">1</span>
                  Each quiz has a unique code
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-secondary flex items-center justify-center text-xs shrink-0 mt-0.5">2</span>
                  Codes expire after the set time
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-secondary flex items-center justify-center text-xs shrink-0 mt-0.5">3</span>
                  Your progress is automatically saved
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnterCode;
