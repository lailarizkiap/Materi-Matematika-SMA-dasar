export type ExamCategory = 'matematika' | 'pedagogik';

export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard' | 'HOTS';

export interface Question {
  id: string;
  number: number;
  topic: string;
  difficulty: DifficultyLevel;
  prompt: string;
  options: [string, string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3 | 4;
  explanation: string;
}

export interface ExamPackage {
  id: string;
  category: ExamCategory;
  packageNumber: number;
  isFoundation?: boolean;
  title: string;
  subtitle: string;
  durationMinutes: number;
  passingScore: number;
  topics: string[];
  questions: Question[];
}

export type ExamMode = 'tryout' | 'latihan';

export interface ExamAttempt {
  id: string;
  packageId: string;
  packageTitle: string;
  category: ExamCategory;
  mode: ExamMode;
  completedAt: string;
  durationSeconds: number;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  score: number;
  answers: Record<string, number>;
  flaggedIds: string[];
}
