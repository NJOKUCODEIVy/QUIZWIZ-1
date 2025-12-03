import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Users, Target, Clock, TrendingUp, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useQuiz } from '@/context/QuizContext';
import { calculateQuizAnalytics } from '@/lib/quiz-utils';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const Analytics = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { quizzes, getQuizById, getAttemptsByQuiz } = useQuiz();

  // If specific quiz, show that quiz's analytics
  const quiz = quizId ? getQuizById(quizId) : null;
  const attempts = quizId ? getAttemptsByQuiz(quizId) : [];
  const analytics = quiz ? calculateQuizAnalytics(quiz, attempts) : null;

  if (quizId && !quiz) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Quiz not found</h1>
          <Button onClick={() => navigate('/analytics')} variant="outline">
            View all analytics
          </Button>
        </div>
      </div>
    );
  }

  // Overview page - list all quizzes
  if (!quizId) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-chart-5 flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Analytics</h1>
            <p className="text-muted-foreground">View performance metrics for your quizzes</p>
          </div>
        </div>

        {quizzes.length === 0 ? (
          <div className="bg-card rounded-2xl border border-border p-8 sm:p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">No quizzes yet</h3>
            <p className="text-muted-foreground">Create a quiz to see analytics here</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {quizzes.map(q => {
              const qAttempts = getAttemptsByQuiz(q.id);
              const qAnalytics = calculateQuizAnalytics(q, qAttempts);
              
              return (
                <button
                  key={q.id}
                  onClick={() => navigate(`/analytics/${q.id}`)}
                  className="bg-card rounded-2xl border border-border p-4 sm:p-6 text-left hover:shadow-lg transition-all duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-foreground text-lg">{q.title}</h3>
                      <p className="text-sm text-muted-foreground">{qAnalytics.totalAttempts} attempts</p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold text-primary">{qAnalytics.averageScore}%</p>
                      <p className="text-sm text-muted-foreground">avg score</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Specific quiz analytics
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <button 
        onClick={() => navigate('/analytics')}
        className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back to Analytics</span>
      </button>

      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">{quiz?.title}</h1>
        <p className="text-muted-foreground">Performance Analytics</p>
      </div>

      {analytics?.totalAttempts === 0 ? (
        <div className="bg-card rounded-2xl border border-border p-8 sm:p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <BarChart3 className="w-8 h-8 text-primary" />
          </div>
          <h3 className="font-semibold text-foreground mb-2">No attempts yet</h3>
          <p className="text-muted-foreground">Analytics will appear once students take this quiz</p>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-card p-4 sm:p-6 rounded-2xl border border-border">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-foreground">{analytics?.totalAttempts}</p>
              <p className="text-sm text-muted-foreground">Total Attempts</p>
            </div>
            <div className="bg-card p-4 sm:p-6 rounded-2xl border border-border">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center mb-3">
                <Target className="w-5 h-5 text-success" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-foreground">{analytics?.averageScore}%</p>
              <p className="text-sm text-muted-foreground">Average Score</p>
            </div>
            <div className="bg-card p-4 sm:p-6 rounded-2xl border border-border">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center mb-3">
                <Clock className="w-5 h-5 text-accent" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-foreground">{Math.floor((analytics?.averageTime || 0) / 60)}m</p>
              <p className="text-sm text-muted-foreground">Avg Time</p>
            </div>
            <div className="bg-card p-4 sm:p-6 rounded-2xl border border-border">
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center mb-3">
                <TrendingUp className="w-5 h-5 text-warning" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-foreground">{analytics?.passRate}%</p>
              <p className="text-sm text-muted-foreground">Pass Rate</p>
            </div>
          </div>

          {/* Score Distribution Chart */}
          <div className="bg-card rounded-2xl border border-border p-6 mb-6">
            <h3 className="font-semibold text-foreground mb-4">Score Distribution</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.scoreDistribution}>
                  <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '12px'
                    }}
                  />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Question Performance */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <h3 className="font-semibold text-foreground mb-4">Question Performance</h3>
            <div className="space-y-4">
              {analytics?.questionAnalytics.map((qa, index) => (
                <div key={qa.questionId} className="p-4 bg-secondary/30 rounded-xl">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex-1">
                      <span className="text-sm font-semibold text-muted-foreground">Q{index + 1}</span>
                      <p className="text-foreground line-clamp-2">{qa.questionText}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-foreground">{qa.correctRate}%</p>
                      <p className="text-xs text-muted-foreground">correct</p>
                    </div>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-success rounded-full transition-all duration-500"
                      style={{ width: `${qa.correctRate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
