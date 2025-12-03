import { useNavigate } from 'react-router-dom';
import { 
  KeyRound, History, LayoutDashboard, BarChart3, 
  Sparkles, TrendingUp, Users, Award, ArrowRight, Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useQuiz } from '@/context/QuizContext';
import { useAuth } from '@/context/AuthContext';

const Index = () => {
  const navigate = useNavigate();
  const { quizzes, attempts } = useQuiz();
  const { user } = useAuth();

  const activeQuizzes = quizzes.filter(q => q.status === 'active').length;
  const totalQuizzes = quizzes.length;
  const totalAttempts = attempts.length;
  const avgScore = attempts.length > 0 
    ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length) 
    : 0;

  const isAdmin = user?.role === 'admin';

  const recentQuizzes = quizzes
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <div className="p-4 sm:p-6 lg:p-8">
        {/* Welcome Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
            Welcome back, {user?.name || 'User'}! 👋
          </h1>
          <p className="text-muted-foreground">
            Here's what's happening with your quizzes today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-card rounded-2xl border border-border p-4 sm:p-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <LayoutDashboard className="w-5 h-5 text-primary" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-foreground">{totalQuizzes}</p>
            <p className="text-sm text-muted-foreground">Total Quizzes</p>
          </div>

          <div className="bg-card rounded-2xl border border-border p-4 sm:p-6 animate-fade-in" style={{ animationDelay: '0.15s' }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-success" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-foreground">{activeQuizzes}</p>
            <p className="text-sm text-muted-foreground">Active Quizzes</p>
          </div>

          <div className="bg-card rounded-2xl border border-border p-4 sm:p-6 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-accent" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-foreground">{totalAttempts}</p>
            <p className="text-sm text-muted-foreground">Total Attempts</p>
          </div>

          <div className="bg-card rounded-2xl border border-border p-4 sm:p-6 animate-fade-in" style={{ animationDelay: '0.25s' }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-chart-5/10 flex items-center justify-center">
                <Award className="w-5 h-5 text-chart-5" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-foreground">{avgScore}%</p>
            <p className="text-sm text-muted-foreground">Avg. Score</p>
          </div>
        </div>

        {/* Main Actions Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Quick Actions */}
          <div className="lg:col-span-2 bg-card rounded-2xl border border-border p-6 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => navigate('/enter-code')}
                className="group flex items-center gap-4 p-4 bg-secondary/50 hover:bg-secondary rounded-xl transition-all duration-200"
              >
                <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                  <KeyRound className="w-6 h-6 text-primary-foreground" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="font-semibold text-foreground">Enter Quiz Code</h3>
                  <p className="text-sm text-muted-foreground">Start a quiz with code</p>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
              </button>

              <button
                onClick={() => navigate('/history')}
                className="group flex items-center gap-4 p-4 bg-secondary/50 hover:bg-secondary rounded-xl transition-all duration-200"
              >
                <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center group-hover:scale-110 transition-transform">
                  <History className="w-6 h-6 text-accent-foreground" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="font-semibold text-foreground">Quiz History</h3>
                  <p className="text-sm text-muted-foreground">View past attempts</p>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
              </button>

              {isAdmin && (
                <>
                  <button
                    onClick={() => navigate('/admin')}
                    className="group flex items-center gap-4 p-4 bg-secondary/50 hover:bg-secondary rounded-xl transition-all duration-200"
                  >
                    <div className="w-12 h-12 rounded-xl bg-success flex items-center justify-center group-hover:scale-110 transition-transform">
                      <LayoutDashboard className="w-6 h-6 text-success-foreground" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="font-semibold text-foreground">Admin Dashboard</h3>
                      <p className="text-sm text-muted-foreground">Manage quizzes</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
                  </button>

                  <button
                    onClick={() => navigate('/analytics')}
                    className="group flex items-center gap-4 p-4 bg-secondary/50 hover:bg-secondary rounded-xl transition-all duration-200"
                  >
                    <div className="w-12 h-12 rounded-xl bg-chart-5 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <BarChart3 className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="font-semibold text-foreground">Analytics</h3>
                      <p className="text-sm text-muted-foreground">View performance</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Create Quiz CTA */}
          {isAdmin && (
            <div className="bg-gradient-to-br from-primary to-primary/80 rounded-2xl p-6 text-primary-foreground animate-fade-in" style={{ animationDelay: '0.35s' }}>
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center mb-4">
                <Plus className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold mb-2">Create New Quiz</h2>
              <p className="text-sm text-primary-foreground/80 mb-4">
                Build engaging quizzes with advanced scheduling, randomization, and analytics.
              </p>
              <Button 
                onClick={() => navigate('/admin/create')}
                variant="secondary"
                className="w-full bg-white text-primary hover:bg-white/90"
              >
                Get Started
              </Button>
            </div>
          )}

          {/* Student CTA */}
          {!isAdmin && (
            <div className="bg-gradient-to-br from-primary to-primary/80 rounded-2xl p-6 text-primary-foreground animate-fade-in" style={{ animationDelay: '0.35s' }}>
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center mb-4">
                <KeyRound className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold mb-2">Join a Quiz</h2>
              <p className="text-sm text-primary-foreground/80 mb-4">
                Enter your quiz code to start taking the assessment.
              </p>
              <Button 
                onClick={() => navigate('/enter-code')}
                variant="secondary"
                className="w-full bg-white text-primary hover:bg-white/90"
              >
                Enter Code
              </Button>
            </div>
          )}
        </div>

        {/* Recent Quizzes */}
        {recentQuizzes.length > 0 && (
          <div className="bg-card rounded-2xl border border-border p-6 animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">Recent Quizzes</h2>
              {isAdmin && (
                <Button variant="ghost" size="sm" onClick={() => navigate('/admin')}>
                  View all
                </Button>
              )}
            </div>
            <div className="space-y-3">
              {recentQuizzes.map((quiz) => (
                <div 
                  key={quiz.id}
                  className="flex items-center gap-4 p-4 bg-secondary/30 hover:bg-secondary/50 rounded-xl transition-colors cursor-pointer"
                  onClick={() => isAdmin ? navigate(`/admin/quiz/${quiz.id}/results`) : navigate(`/quiz/${quiz.id}/start`)}
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-foreground truncate">{quiz.title}</h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="font-mono bg-secondary px-2 py-0.5 rounded">{quiz.code}</span>
                      <span>•</span>
                      <span>{quiz.questions.length} questions</span>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    quiz.status === 'active' ? 'bg-success/20 text-success' :
                    quiz.status === 'draft' ? 'bg-muted text-muted-foreground' :
                    'bg-destructive/20 text-destructive'
                  }`}>
                    {quiz.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {quizzes.length === 0 && (
          <div className="text-center py-12 bg-card rounded-2xl border border-border animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No quizzes yet</h3>
            <p className="text-muted-foreground mb-4">
              {isAdmin ? 'Create your first quiz to get started!' : 'Enter a quiz code to start taking quizzes.'}
            </p>
            <Button onClick={() => navigate(isAdmin ? '/admin/create' : '/enter-code')}>
              {isAdmin ? 'Create Quiz' : 'Enter Code'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
