import type { Quiz, QuizQuestion, QuizAttempt, QuizAnalytics, QuestionAnalytics, StudentResult } from '../types/quiz';

export function generateQuizCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 3; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  code += '-';
  for (let i = 0; i < 3; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function prepareQuizQuestions(quiz: Quiz): QuizQuestion[] {
  let questions = [...quiz.questions];
  
  // Randomize questions if enabled
  if (quiz.settings.randomizeQuestions) {
    questions = shuffleArray(questions);
  }
  
  // Select subset if question pool is configured
  if (quiz.settings.questionsPerAttempt && quiz.settings.questionsPerAttempt < questions.length) {
    questions = questions.slice(0, quiz.settings.questionsPerAttempt);
  }
  
  // Randomize options if enabled
  if (quiz.settings.randomizeOptions) {
    questions = questions.map(q => ({
      ...q,
      options: shuffleArray(q.options)
    }));
  }
  
  return questions;
}

export function calculateScore(
  questions: QuizQuestion[],
  answers: { questionId: string; selectedOptionId: string | null }[]
): { score: number; totalPoints: number; percentage: number } {
  let score = 0;
  let totalPoints = 0;
  
  questions.forEach(question => {
    totalPoints += question.points;
    const answer = answers.find(a => a.questionId === question.id);
    if (answer?.selectedOptionId) {
      const selectedOption = question.options.find(o => o.id === answer.selectedOptionId);
      if (selectedOption?.isCorrect) {
        score += question.points;
      }
    }
  });
  
  return {
    score,
    totalPoints,
    percentage: totalPoints > 0 ? Math.round((score / totalPoints) * 100) : 0
  };
}

export function getQuizStatus(quiz: Quiz): 'draft' | 'scheduled' | 'active' | 'closed' {
  const now = new Date();
  
  if (quiz.status === 'draft') return 'draft';
  
  if (quiz.schedule.openDate && new Date(quiz.schedule.openDate) > now) {
    return 'scheduled';
  }
  
  if (quiz.schedule.closeDate && new Date(quiz.schedule.closeDate) < now) {
    return 'closed';
  }
  
  return 'active';
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function calculateQuizAnalytics(quiz: Quiz, attempts: QuizAttempt[]): QuizAnalytics {
  if (attempts.length === 0) {
    return {
      quizId: quiz.id,
      totalAttempts: 0,
      averageScore: 0,
      averageTime: 0,
      highestScore: 0,
      lowestScore: 0,
      passRate: 0,
      questionAnalytics: [],
      scoreDistribution: []
    };
  }

  const scores = attempts.map(a => a.percentage);
  const times = attempts.map(a => a.timeSpent);
  
  // Score distribution
  const ranges = ['0-20%', '21-40%', '41-60%', '61-80%', '81-100%'];
  const scoreDistribution = ranges.map((range, index) => {
    const min = index * 20;
    const max = (index + 1) * 20;
    const count = scores.filter(s => s >= min && s < (index === 4 ? 101 : max)).length;
    return { range, count };
  });

  // Question analytics
  const questionAnalytics: QuestionAnalytics[] = quiz.questions.map(question => {
    const questionAnswers = attempts.flatMap(a => 
      a.answers.filter(ans => ans.questionId === question.id)
    );
    
    const correctCount = questionAnswers.filter(a => {
      const option = question.options.find(o => o.id === a.selectedOptionId);
      return option?.isCorrect;
    }).length;

    const optionDistribution = question.options.map(option => {
      const count = questionAnswers.filter(a => a.selectedOptionId === option.id).length;
      return {
        optionId: option.id,
        text: option.text,
        count,
        percentage: questionAnswers.length > 0 ? Math.round((count / questionAnswers.length) * 100) : 0
      };
    });

    return {
      questionId: question.id,
      questionText: question.text,
      correctRate: questionAnswers.length > 0 ? Math.round((correctCount / questionAnswers.length) * 100) : 0,
      averageTime: questionAnswers.length > 0 
        ? Math.round(questionAnswers.reduce((sum, a) => sum + a.timeSpent, 0) / questionAnswers.length)
        : 0,
      optionDistribution
    };
  });

  return {
    quizId: quiz.id,
    totalAttempts: attempts.length,
    averageScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
    averageTime: Math.round(times.reduce((a, b) => a + b, 0) / times.length),
    highestScore: Math.max(...scores),
    lowestScore: Math.min(...scores),
    passRate: Math.round((scores.filter(s => s >= 60).length / scores.length) * 100),
    questionAnalytics,
    scoreDistribution
  };
}

export function getStudentResults(quizId: string, attempts: QuizAttempt[]): StudentResult[] {
  const studentMap = new Map<string, QuizAttempt[]>();
  
  attempts
    .filter(a => a.quizId === quizId)
    .forEach(attempt => {
      const existing = studentMap.get(attempt.studentId) || [];
      studentMap.set(attempt.studentId, [...existing, attempt]);
    });

  return Array.from(studentMap.entries()).map(([studentId, studentAttempts]) => {
    const bestAttempt = studentAttempts.reduce((best, current) => 
      current.percentage > best.percentage ? current : best
    );
    
    return {
      studentId,
      studentName: bestAttempt.studentName,
      score: bestAttempt.score,
      totalPoints: bestAttempt.totalPoints,
      percentage: bestAttempt.percentage,
      attempts: studentAttempts.length,
      lastAttemptAt: studentAttempts
        .map(a => a.completedAt || a.startedAt)
        .sort()
        .reverse()[0]
    };
  });
}
