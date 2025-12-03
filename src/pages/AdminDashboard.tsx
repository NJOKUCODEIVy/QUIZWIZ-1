import { useNavigate } from 'react-router-dom';
import { Plus, Users, FileQuestion, Clock, Trash2, Edit, Eye, BarChart2, Copy } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useQuiz } from '../context/QuizContext';
import { StatusBadge } from '../components/StatusBadge';
import { getQuizStatus } from '@/lib/quiz-utils';
import { toast } from '@/hooks/use-toast';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { quizzes, attempts, deleteQuiz, getAttemptsByQuiz } = useQuiz();

  const handleDelete = (quizId: string, title: string) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      deleteQuiz(quizId);
      toast({
        title: "Quiz deleted",
        description: `"${title}" has been deleted.`
      });
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({ title: "Code copied!", description: `Quiz code ${code} copied to clipboard` });
  };

  const stats = {
    totalQuizzes: quizzes.length,
    activeQuizzes: quizzes.filter(q => getQuizStatus(q) === 'active').length,
    totalAttempts: attempts.length,
    totalStudents: new Set(attempts.map(a => a.studentId)).size
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage your quizzes and view statistics</p>
        </div>
        <Button onClick={() => navigate('/admin/create')} className="gap-2 w-full sm:w-auto">
          <Plus className="w-4 h-4" />
          Create Quiz
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-card p-4 sm:p-6 rounded-2xl border border-border">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
            <FileQuestion className="w-5 h-5 text-primary" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-foreground">{stats.totalQuizzes}</p>
          <p className="text-sm text-muted-foreground">Total Quizzes</p>
        </div>
        <div className="bg-card p-4 sm:p-6 rounded-2xl border border-border">
          <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center mb-3">
            <Clock className="w-5 h-5 text-success" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-foreground">{stats.activeQuizzes}</p>
          <p className="text-sm text-muted-foreground">Active</p>
        </div>
        <div className="bg-card p-4 sm:p-6 rounded-2xl border border-border">
          <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center mb-3">
            <Users className="w-5 h-5 text-accent" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-foreground">{stats.totalStudents}</p>
          <p className="text-sm text-muted-foreground">Students</p>
        </div>
        <div className="bg-card p-4 sm:p-6 rounded-2xl border border-border">
          <div className="w-10 h-10 rounded-xl bg-chart-5/10 flex items-center justify-center mb-3">
            <BarChart2 className="w-5 h-5 text-chart-5" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-foreground">{stats.totalAttempts}</p>
          <p className="text-sm text-muted-foreground">Attempts</p>
        </div>
      </div>

      {/* Quiz List */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-border">
          <h2 className="font-semibold text-foreground text-lg">All Quizzes</h2>
        </div>
        
        {quizzes.length === 0 ? (
          <div className="p-8 sm:p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <FileQuestion className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">No quizzes yet</h3>
            <p className="text-muted-foreground mb-4">Create your first quiz to get started</p>
            <Button onClick={() => navigate('/admin/create')} className="gap-2">
              <Plus className="w-4 h-4" />
              Create Quiz
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {quizzes.map(quiz => {
              const quizAttempts = getAttemptsByQuiz(quiz.id);
              const status = getQuizStatus(quiz);
              
              return (
                <div key={quiz.id} className="p-4 sm:p-6 hover:bg-secondary/30 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="font-semibold text-foreground">{quiz.title}</h3>
                        <StatusBadge status={status} />
                      </div>
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{quiz.description}</p>
                      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <FileQuestion className="w-4 h-4" />
                          {quiz.questions.length} questions
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Users className="w-4 h-4" />
                          {quizAttempts.length} attempts
                        </span>
                        <button 
                          onClick={() => copyCode(quiz.code)}
                          className="flex items-center gap-1.5 font-mono bg-secondary hover:bg-secondary/80 px-2 py-1 rounded transition-colors"
                        >
                          <Copy className="w-3 h-3" />
                          {quiz.code}
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/admin/quiz/${quiz.id}/results`)}
                        className="gap-1.5"
                      >
                        <Eye className="w-4 h-4" />
                        <span className="hidden sm:inline">Results</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/analytics/${quiz.id}`)}
                        className="gap-1.5"
                      >
                        <BarChart2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Analytics</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/admin/edit/${quiz.id}`)}
                        className="gap-1.5"
                      >
                        <Edit className="w-4 h-4" />
                        <span className="hidden sm:inline">Edit</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(quiz.id, quiz.title)}
                        className="text-destructive hover:text-destructive gap-1.5"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Delete</span>
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
