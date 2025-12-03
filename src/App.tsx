import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QuizProvider } from "@/context/QuizContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { Layout } from "@/components/Layout";
import Index from "./pages/Index";
import EnterCode from "./pages/EnterCode";
import AdminDashboard from "./pages/AdminDashboard";
import CreateQuiz from "./pages/CreateQuiz";
import QuizStart from "./pages/QuizStart";
import TakeQuiz from "./pages/TakeQuiz";
import QuizResults from "./pages/QuizResults";
import QuizHistory from "./pages/QuizHistory";
import Analytics from "./pages/Analytics";
import QuizResultsAdmin from "./pages/QuizResultsAdmin";
import Settings from "./pages/Settings";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";

import NotFound from "./pages/NotFound";
import { Loader2 } from "lucide-react";

const queryClient = new QueryClient();

// Protected route wrapper - requires authentication
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { currentUser, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/signin" replace />;
  }

  return <Layout>{children}</Layout>;
}

// Auth route wrapper - redirects to home if already logged in
function AuthRoute({ children }: { children: React.ReactNode }) {
  const { currentUser, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (currentUser) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Auth Routes - Accessible only when logged out */}
      <Route 
        path="/signin" 
        element={
          <AuthRoute>
            <SignIn />
          </AuthRoute>
        } 
      />
      <Route 
        path="/signup" 
        element={
          <AuthRoute>
            <SignUp />
          </AuthRoute>
        } 
      />
      
      <Route 
        path="/" 
        element={
          <ProtectedRoute>
            <Index />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/enter-code" 
        element={
          <ProtectedRoute>
            <EnterCode />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/admin" 
        element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/admin/create" 
        element={
          <ProtectedRoute>
            <CreateQuiz />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/admin/edit/:quizId" 
        element={
          <ProtectedRoute>
            <CreateQuiz />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/admin/quiz/:quizId/results" 
        element={
          <ProtectedRoute>
            <QuizResultsAdmin />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/quiz/:quizId/start" 
        element={
          <ProtectedRoute>
            <QuizStart />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/quiz/:quizId/take" 
        element={
          <ProtectedRoute>
            <TakeQuiz />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/quiz/:quizId/results" 
        element={
          <ProtectedRoute>
            <QuizResults />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/history" 
        element={
          <ProtectedRoute>
            <QuizHistory />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/analytics" 
        element={
          <ProtectedRoute>
            <Analytics />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/analytics/:quizId" 
        element={
          <ProtectedRoute>
            <Analytics />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/settings" 
        element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        } 
      />
      
      {/* 404 Not Found - Only for invalid routes */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <AuthProvider>
        <QuizProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <AppRoutes />
          </TooltipProvider>
        </QuizProvider>
      </AuthProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;