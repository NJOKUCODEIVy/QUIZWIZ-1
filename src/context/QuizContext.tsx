import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Quiz, QuizAttempt, AuditLog } from '@/types/quiz';
import { generateId } from '@/lib/quiz-utils';

interface QuizContextType {
  quizzes: Quiz[];
  attempts: QuizAttempt[];
  auditLogs: AuditLog[];
  addQuiz: (quiz: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt'>) => Quiz;
  updateQuiz: (id: string, updates: Partial<Quiz>) => void;
  deleteQuiz: (id: string) => void;
  getQuizByCode: (code: string) => Quiz | undefined;
  getQuizById: (id: string) => Quiz | undefined;
  addAttempt: (attempt: Omit<QuizAttempt, 'id'>) => QuizAttempt;
  getAttemptsByQuiz: (quizId: string) => QuizAttempt[];
  getAttemptsByStudent: (studentId: string) => QuizAttempt[];
  getStudentAttemptCount: (quizId: string, studentId: string) => number;
  addAuditLog: (log: Omit<AuditLog, 'id' | 'timestamp'>) => void;
}

const QuizContext = createContext<QuizContextType | undefined>(undefined);

const STORAGE_KEYS = {
  QUIZZES: 'quizwiz_quizzes',
  ATTEMPTS: 'quizwiz_attempts',
  AUDIT_LOGS: 'quizwiz_audit_logs'
};

export function QuizProvider({ children }: { children: ReactNode }) {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const storedQuizzes = localStorage.getItem(STORAGE_KEYS.QUIZZES);
    const storedAttempts = localStorage.getItem(STORAGE_KEYS.ATTEMPTS);
    const storedLogs = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);

    if (storedQuizzes) setQuizzes(JSON.parse(storedQuizzes));
    if (storedAttempts) setAttempts(JSON.parse(storedAttempts));
    if (storedLogs) setAuditLogs(JSON.parse(storedLogs));
  }, []);

  // Save to localStorage on changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(quizzes));
  }, [quizzes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(attempts));
  }, [attempts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(auditLogs));
  }, [auditLogs]);

  const addQuiz = (quizData: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt'>): Quiz => {
    const now = new Date().toISOString();
    const newQuiz: Quiz = {
      ...quizData,
      id: generateId(),
      createdAt: now,
      updatedAt: now
    };
    setQuizzes(prev => [...prev, newQuiz]);
    addAuditLog({
      action: 'CREATE',
      entityType: 'quiz',
      entityId: newQuiz.id,
      details: `Created quiz: ${newQuiz.title}`
    });
    return newQuiz;
  };

  const updateQuiz = (id: string, updates: Partial<Quiz>) => {
    setQuizzes(prev => prev.map(quiz => 
      quiz.id === id 
        ? { ...quiz, ...updates, updatedAt: new Date().toISOString() }
        : quiz
    ));
    addAuditLog({
      action: 'UPDATE',
      entityType: 'quiz',
      entityId: id,
      details: `Updated quiz fields: ${Object.keys(updates).join(', ')}`
    });
  };

  const deleteQuiz = (id: string) => {
    const quiz = quizzes.find(q => q.id === id);
    setQuizzes(prev => prev.filter(q => q.id !== id));
    addAuditLog({
      action: 'DELETE',
      entityType: 'quiz',
      entityId: id,
      details: `Deleted quiz: ${quiz?.title || id}`
    });
  };

  const getQuizByCode = (code: string) => {
    return quizzes.find(q => q.code.toUpperCase() === code.toUpperCase());
  };

  const getQuizById = (id: string) => {
    return quizzes.find(q => q.id === id);
  };

  const addAttempt = (attemptData: Omit<QuizAttempt, 'id'>): QuizAttempt => {
    const newAttempt: QuizAttempt = {
      ...attemptData,
      id: generateId()
    };
    setAttempts(prev => [...prev, newAttempt]);
    addAuditLog({
      action: 'SUBMIT',
      entityType: 'attempt',
      entityId: newAttempt.id,
      userId: attemptData.studentId,
      details: `Student ${attemptData.studentName} (${attemptData.studentId}) completed quiz with score ${attemptData.percentage}%`
    });
    return newAttempt;
  };

  const getAttemptsByQuiz = (quizId: string) => {
    return attempts.filter(a => a.quizId === quizId);
  };

  const getAttemptsByStudent = (studentId: string) => {
    return attempts.filter(a => a.studentId === studentId);
  };

  const getStudentAttemptCount = (quizId: string, studentId: string) => {
    return attempts.filter(a => a.quizId === quizId && a.studentId === studentId).length;
  };

  const addAuditLog = (logData: Omit<AuditLog, 'id' | 'timestamp'>) => {
    const newLog: AuditLog = {
      ...logData,
      id: generateId(),
      timestamp: new Date().toISOString()
    };
    setAuditLogs(prev => [...prev, newLog]);
  };

  return (
    <QuizContext.Provider value={{
      quizzes,
      attempts,
      auditLogs,
      addQuiz,
      updateQuiz,
      deleteQuiz,
      getQuizByCode,
      getQuizById,
      addAttempt,
      getAttemptsByQuiz,
      getAttemptsByStudent,
      getStudentAttemptCount,
      addAuditLog
    }}>
      {children}
    </QuizContext.Provider>
  );
}

export function useQuiz() {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return context;
}
