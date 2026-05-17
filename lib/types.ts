// API Types based on the backend schema

export type VocabularyStatus = 'unknown' | 'learning' | 'known' | 'ignored';

export type ExerciseType = 'word_meaning' | 'reverse_translation' | 'word_to_image';

export interface SongReference {
  songId: string;
  title: string;
  artist: string;
  lineText: string;
}

export interface WordInsight {
  _id: string;
  word: string;
  translation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  frequency: number;
  partOfSpeech: string;
  exampleSentence: string;
  songReferences: SongReference[];
  imageUrl?: string;
}

export interface WordInsightWithVocab extends WordInsight {
  vocabularyStatus: VocabularyStatus;
  lastPracticed?: string;
  correctCount: number;
  incorrectCount: number;
}

export interface VocabularySummary {
  totalWords: number;
  unknown: number;
  learning: number;
  known: number;
  ignored: number;
  recommendedForPractice: string[];
}

export interface ExerciseOption {
  id: string;
  text: string;
  imageUrl?: string;
}

export interface Exercise {
  exerciseId: string;
  type: ExerciseType;
  wordInsightId: string;
  word: string;
  prompt: string;
  options: ExerciseOption[];
  imageUrl?: string;
}

export interface PracticeSession {
  _id: string;
  userId: string;
  exercises: Exercise[];
  startedAt: string;
  completedAt?: string;
  totalExercises: number;
  completedExercises: number;
}

export interface AttemptResult {
  correct: boolean;
  correctAnswer: string;
  explanation: string;
  updatedVocabularyStatus: VocabularyStatus;
}

export interface SessionResults {
  sessionId: string;
  userId: string;
  totalExercises: number;
  correctAnswers: number;
  incorrectAnswers: number;
  score: number;
  completedAt: string;
  exerciseResults: {
    exerciseId: string;
    word: string;
    correct: boolean;
    userAnswer: string;
    correctAnswer: string;
  }[];
}
