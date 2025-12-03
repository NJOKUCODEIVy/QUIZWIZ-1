import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Users, Trophy, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useQuiz } from '@/context/QuizContext';
import { getStudentResults, formatDate } from '@/lib/quiz-utils';
import { cn } from '@/lib/utils';
import { useState } from 'react';

const QuizResultsAdmin = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { getQuizById, attempts } = useQuiz();
  const [search, setSearch] = useState('');

  const quiz = getQuizById(quizId || '');

  if (!quiz) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Quiz not found</h1>
          <Button onClick={() => navigate('/admin')}>Go to Dashboard</Button>
        </div>
      </div>
    );
  }

  const studentResults = getStudentResults(quiz.id, attempts);
  
  const filteredResults = studentResults.filter(r => 
    r.studentId.toLowerCase().includes(search.toLowerCase()) ||
    r.studentName.toLowerCase().includes(search.toLowerCase())
  );

  const sortedResults = [...filteredResults].sort((a, b) => b.percentage - a.percentage);

  const exportToCSV = () => {
    const headers = ['Student ID', 'Student Name', 'Score', 'Total Points', 'Percentage', 'Attempts', 'Last Attempt'];
    const rows = sortedResults.map(r => [
      r.studentId,
      r.studentName,
      r.score,
      r.totalPoints,
      `${r.percentage}%`,
      r.attempts,
      formatDate(r.lastAttemptAt)
    ]);
    
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${quiz.title.replace(/\s+/g, '_')}_results.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getGradeColor = (percentage: number) => {
    if (percentage >= 70) return 'text-success';
    if (percentage >= 50) return 'text-warning';
    return 'text-destructive';
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <button 
          onClick={() => navigate('/admin')}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex items-start justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-1">{quiz.title}</h1>
            <p className="text-muted-foreground">Student Results</p>
          </div>
          <Button onClick={exportToCSV} variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-card p-4 rounded-xl border border-border">
            <Users className="w-6 h-6 text-primary mb-2" />
            <p className="text-2xl font-bold text-foreground">{studentResults.length}</p>
            <p className="text-sm text-muted-foreground">Students</p>
          </div>
          <div className="bg-card p-4 rounded-xl border border-border">
            <Trophy className="w-6 h-6 text-success mb-2" />
            <p className="text-2xl font-bold text-foreground">
              {studentResults.length > 0 ? Math.max(...studentResults.map(r => r.percentage)) : 0}%
            </p>
            <p className="text-sm text-muted-foreground">Highest Score</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search by student ID or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Results Table */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="text-left p-4 font-semibold text-foreground">Rank</th>
                  <th className="text-left p-4 font-semibold text-foreground">Student ID</th>
                  <th className="text-left p-4 font-semibold text-foreground">Name</th>
                  <th className="text-right p-4 font-semibold text-foreground">Score</th>
                  <th className="text-right p-4 font-semibold text-foreground">Percentage</th>
                  <th className="text-right p-4 font-semibold text-foreground">Attempts</th>
                </tr>
              </thead>
              <tbody>
                {sortedResults.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                      No results found
                    </td>
                  </tr>
                ) : (
                  sortedResults.map((result, index) => (
                    <tr key={result.studentId} className="border-b border-border last:border-0 hover:bg-secondary/20">
                      <td className="p-4">
                        <span className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold",
                          index === 0 && "bg-warning/20 text-warning",
                          index === 1 && "bg-muted text-muted-foreground",
                          index === 2 && "bg-warning/10 text-warning",
                          index > 2 && "bg-secondary text-secondary-foreground"
                        )}>
                          {index + 1}
                        </span>
                      </td>
                      <td className="p-4 font-mono text-foreground">{result.studentId}</td>
                      <td className="p-4 text-foreground">{result.studentName}</td>
                      <td className="p-4 text-right text-foreground">
                        {result.score}/{result.totalPoints}
                      </td>
                      <td className={cn("p-4 text-right font-bold", getGradeColor(result.percentage))}>
                        {result.percentage}%
                      </td>
                      <td className="p-4 text-right text-muted-foreground">{result.attempts}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizResultsAdmin;
