export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface QuizQuestion {
  id: string;
  text: string;
  options: QuizOption[];
  points: number;
  timeLimit?: number; // seconds per question
}

export interface QuizSchedule {
  openDate?: string;
  closeDate?: string;
  timeLimit: number; // minutes
  attemptLimit: number;
}

export interface QuizSettings {
  randomizeQuestions: boolean;
  randomizeOptions: boolean;
  showResultsImmediately: boolean;
  showCorrectAnswers: boolean;
  requireStudentId: boolean;
  requireStudentName: boolean;
  questionsPerAttempt?: number; // for question pools
  preventCopyPaste: boolean;
  proctoringMode: boolean;
}

export interface Quiz {
  id: string;
  code: string;
  title: string;
  description: string;
  questions: QuizQuestion[];
  schedule: QuizSchedule;
  settings: QuizSettings;
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'scheduled' | 'active' | 'closed';
}

export interface StudentAnswer {
  questionId: string;
  selectedOptionId: string | null;
  timeSpent: number; // seconds
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  studentId: string;
  studentName: string;
  answers: StudentAnswer[];
  score: number;
  totalPoints: number;
  percentage: number;
  startedAt: string;
  completedAt?: string;
  timeSpent: number; // seconds
  ipAddress?: string;
}

export interface StudentResult {
  studentId: string;
  studentName: string;
  score: number;
  totalPoints: number;
  percentage: number;
  attempts: number;
  lastAttemptAt: string;
}

export interface QuizAnalytics {
  quizId: string;
  totalAttempts: number;
  averageScore: number;
  averageTime: number;
  highestScore: number;
  lowestScore: number;
  passRate: number;
  questionAnalytics: QuestionAnalytics[];
  scoreDistribution: { range: string; count: number }[];
}

export interface QuestionAnalytics {
  questionId: string;
  questionText: string;
  correctRate: number;
  averageTime: number;
  optionDistribution: { optionId: string; text: string; count: number; percentage: number }[];
}

export interface AuditLog {
  id: string;
  action: string;
  entityType: 'quiz' | 'attempt' | 'settings';
  entityId: string;
  userId?: string;
  details: string;
  timestamp: string;
  ipAddress?: string;
}
