import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, GripVertical, Check } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Switch } from '../components/ui/switch';
import { Label } from '../components/ui/label';
import { useQuiz } from '../context/QuizContext';
import { generateQuizCode, generateId } from '../lib/quiz-utils';
import type { Quiz, QuizQuestion, QuizOption } from '../types/quiz';
import { toast } from '../hooks/use-toast';

const CreateQuiz = () => {
  const navigate = useNavigate();
  const { addQuiz } = useQuiz();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState<QuizQuestion[]>([
    {
      id: generateId(),
      text: '',
      options: [
        { id: generateId(), text: '', isCorrect: true },
        { id: generateId(), text: '', isCorrect: false },
        { id: generateId(), text: '', isCorrect: false },
        { id: generateId(), text: '', isCorrect: false }
      ],
      points: 1
    }
  ]);

  // Schedule settings
  const [openDate, setOpenDate] = useState('');
  const [closeDate, setCloseDate] = useState('');
  const [timeLimit, setTimeLimit] = useState(30);
  const [attemptLimit, setAttemptLimit] = useState(1);

  // Quiz settings
  const [randomizeQuestions, setRandomizeQuestions] = useState(false);
  const [randomizeOptions, setRandomizeOptions] = useState(false);
  const [showResultsImmediately, setShowResultsImmediately] = useState(true);
  const [showCorrectAnswers, setShowCorrectAnswers] = useState(false);
  const [requireStudentId, setRequireStudentId] = useState(true);
  const [requireStudentName, setRequireStudentName] = useState(true);
  const [questionsPerAttempt, setQuestionsPerAttempt] = useState<number | undefined>(undefined);
  const [preventCopyPaste, setPreventCopyPaste] = useState(false);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: generateId(),
        text: '',
        options: [
          { id: generateId(), text: '', isCorrect: true },
          { id: generateId(), text: '', isCorrect: false },
          { id: generateId(), text: '', isCorrect: false },
          { id: generateId(), text: '', isCorrect: false }
        ],
        points: 1
      }
    ]);
  };

  const removeQuestion = (questionId: string) => {
    if (questions.length > 1) {
      setQuestions(questions.filter(q => q.id !== questionId));
    }
  };

  const updateQuestion = (questionId: string, updates: Partial<QuizQuestion>) => {
    setQuestions(questions.map(q => 
      q.id === questionId ? { ...q, ...updates } : q
    ));
  };

  const updateOption = (questionId: string, optionId: string, updates: Partial<QuizOption>) => {
    setQuestions(questions.map(q => {
      if (q.id !== questionId) return q;
      return {
        ...q,
        options: q.options.map(o => 
          o.id === optionId ? { ...o, ...updates } : o
        )
      };
    }));
  };

  const setCorrectOption = (questionId: string, optionId: string) => {
    setQuestions(questions.map(q => {
      if (q.id !== questionId) return q;
      return {
        ...q,
        options: q.options.map(o => ({
          ...o,
          isCorrect: o.id === optionId
        }))
      };
    }));
  };

  const handleSubmit = (status: 'draft' | 'active') => {
    if (!title.trim()) {
      toast({ title: "Title required", description: "Please enter a quiz title", variant: "destructive" });
      return;
    }

    const validQuestions = questions.filter(q => 
      q.text.trim() && q.options.filter(o => o.text.trim()).length >= 2
    );

    if (validQuestions.length === 0) {
      toast({ title: "Questions required", description: "Please add at least one valid question with 2+ options", variant: "destructive" });
      return;
    }

    const quiz: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt'> = {
      code: generateQuizCode(),
      title: title.trim(),
      description: description.trim(),
      questions: validQuestions,
      schedule: {
        openDate: openDate || undefined,
        closeDate: closeDate || undefined,
        timeLimit,
        attemptLimit
      },
      settings: {
        randomizeQuestions,
        randomizeOptions,
        showResultsImmediately,
        showCorrectAnswers,
        requireStudentId,
        requireStudentName,
        questionsPerAttempt,
        preventCopyPaste,
        proctoringMode: false
      },
      status
    };

    const newQuiz = addQuiz(quiz);
    
    toast({
      title: "Quiz created!",
      description: `Quiz code: ${newQuiz.code}`
    });
    
    navigate('/admin');
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="container max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <button 
          onClick={() => navigate('/admin')}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Dashboard</span>
        </button>

        <h1 className="text-3xl font-bold text-foreground mb-8">Create New Quiz</h1>

        {/* Basic Info */}
        <section className="bg-card rounded-xl border border-border p-6 mb-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Basic Information</h2>
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Quiz Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter quiz title"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter quiz description"
                className="mt-1"
                rows={3}
              />
            </div>
          </div>
        </section>

        {/* Schedule Settings */}
        <section className="bg-card rounded-xl border border-border p-6 mb-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Schedule & Limits</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="openDate">Open Date (Optional)</Label>
              <Input
                id="openDate"
                type="datetime-local"
                value={openDate}
                onChange={(e) => setOpenDate(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="closeDate">Close Date (Optional)</Label>
              <Input
                id="closeDate"
                type="datetime-local"
                value={closeDate}
                onChange={(e) => setCloseDate(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="timeLimit">Time Limit (minutes)</Label>
              <Input
                id="timeLimit"
                type="number"
                min={1}
                value={timeLimit}
                onChange={(e) => setTimeLimit(parseInt(e.target.value) || 30)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="attemptLimit">Attempt Limit</Label>
              <Input
                id="attemptLimit"
                type="number"
                min={1}
                value={attemptLimit}
                onChange={(e) => setAttemptLimit(parseInt(e.target.value) || 1)}
                className="mt-1"
              />
            </div>
          </div>
        </section>

        {/* Quiz Settings */}
        <section className="bg-card rounded-xl border border-border p-6 mb-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Quiz Settings</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Randomize Questions</Label>
                <p className="text-sm text-muted-foreground">Shuffle question order for each attempt</p>
              </div>
              <Switch checked={randomizeQuestions} onCheckedChange={setRandomizeQuestions} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Randomize Options</Label>
                <p className="text-sm text-muted-foreground">Shuffle answer choices</p>
              </div>
              <Switch checked={randomizeOptions} onCheckedChange={setRandomizeOptions} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Show Results Immediately</Label>
                <p className="text-sm text-muted-foreground">Display score after submission</p>
              </div>
              <Switch checked={showResultsImmediately} onCheckedChange={setShowResultsImmediately} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Show Correct Answers</Label>
                <p className="text-sm text-muted-foreground">Reveal correct answers after completion</p>
              </div>
              <Switch checked={showCorrectAnswers} onCheckedChange={setShowCorrectAnswers} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Require Student ID</Label>
                <p className="text-sm text-muted-foreground">Students must enter their ID</p>
              </div>
              <Switch checked={requireStudentId} onCheckedChange={setRequireStudentId} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Require Student Name</Label>
                <p className="text-sm text-muted-foreground">Students must enter their name</p>
              </div>
              <Switch checked={requireStudentName} onCheckedChange={setRequireStudentName} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Prevent Copy/Paste</Label>
                <p className="text-sm text-muted-foreground">Disable copying quiz content</p>
              </div>
              <Switch checked={preventCopyPaste} onCheckedChange={setPreventCopyPaste} />
            </div>
            <div>
              <Label htmlFor="questionsPool">Question Pool Size (Optional)</Label>
              <p className="text-sm text-muted-foreground mb-2">Show only N random questions from the total</p>
              <Input
                id="questionsPool"
                type="number"
                min={1}
                placeholder="Leave empty to show all"
                value={questionsPerAttempt || ''}
                onChange={(e) => setQuestionsPerAttempt(e.target.value ? parseInt(e.target.value) : undefined)}
                className="max-w-[200px]"
              />
            </div>
          </div>
        </section>

        {/* Questions */}
        <section className="bg-card rounded-xl border border-border p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Questions</h2>
            <Button onClick={addQuestion}  className="gap-2">
              <Plus className="w-4 h-4" />
              Add Question
            </Button>
          </div>

          <div className="space-y-6">
            {questions.map((question, qIndex) => (
              <div key={question.id} className="p-4 bg-secondary/30 rounded-lg border border-border">
                <div className="flex items-start gap-3 mb-4">
                  <GripVertical className="w-5 h-5 text-muted-foreground mt-2 cursor-grab" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-semibold text-muted-foreground">Q{qIndex + 1}</span>
                      <Input
                        type="number"
                        min={1}
                        value={question.points}
                        onChange={(e) => updateQuestion(question.id, { points: parseInt(e.target.value) || 1 })}
                        className="w-20 h-8 text-sm"
                        placeholder="Points"
                      />
                      <span className="text-sm text-muted-foreground">pts</span>
                    </div>
                    <Textarea
                      value={question.text}
                      onChange={(e) => updateQuestion(question.id, { text: e.target.value })}
                      placeholder="Enter your question..."
                      rows={2}
                    />
                  </div>
                  {questions.length > 1 && (
                    <Button
                    
                      onClick={() => removeQuestion(question.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>

                <div className="ml-8 space-y-2">
                  <p className="text-sm text-muted-foreground mb-2">Options (click to mark correct answer)</p>
                  {question.options.map((option, oIndex) => (
                    <div key={option.id} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCorrectOption(question.id, option.id)}
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                          option.isCorrect 
                            ? 'bg-success border-success text-success-foreground' 
                            : 'border-border hover:border-primary'
                        }`}
                      >
                        {option.isCorrect && <Check className="w-4 h-4" />}
                      </button>
                      <Input
                        value={option.text}
                        onChange={(e) => updateOption(question.id, option.id, { text: e.target.value })}
                        placeholder={`Option ${oIndex + 1}`}
                        className="flex-1"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Actions */}
        <div className="flex gap-4">
          <Button  className="flex-1" onClick={() => handleSubmit('draft')}>
            Save as Draft
          </Button>
          <Button className="flex-1" onClick={() => handleSubmit('active')}>
            Publish Quiz
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CreateQuiz;
