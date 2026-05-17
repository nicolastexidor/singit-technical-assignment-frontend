import type {
  WordInsightWithVocab,
  VocabularySummary,
  VocabularyStatus,
  PracticeSession,
  AttemptResult,
  SessionResults,
  ExerciseType,
} from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function mapDifficulty(n: number): 'easy' | 'medium' | 'hard' {
  if (n <= 0.33) return 'easy';
  if (n <= 0.66) return 'medium';
  return 'hard';
}

function mapInsightWithVocab(item: any): WordInsightWithVocab {
  const { insight, vocabularyState } = item;
  return {
    _id: String(insight._id),
    word: insight.word,
    translation: insight.translations?.find((t: any) => t.language === 'es')?.text ?? '',
    difficulty: mapDifficulty(insight.difficulty),
    frequency: insight.frequency,
    partOfSpeech: '',
    exampleSentence: insight.examples?.[0]?.text ?? '',
    songReferences: (insight.songRefs ?? []).map((s: any) => ({
      songId: s.songId,
      title: s.title,
      artist: '',
      lineText: '',
    })),
    imageUrl: insight.imageRefs?.[0]?.url,
    vocabularyStatus: vocabularyState.status,
    lastPracticed: vocabularyState.lastPracticedAt ?? undefined,
    correctCount: vocabularyState.correctCount,
    incorrectCount: vocabularyState.incorrectCount,
  };
}

function mapSession(raw: any): PracticeSession {
  return {
    _id: String(raw._id),
    userId: raw.userId,
    exercises: (raw.exercises ?? []).map((e: any) => ({
      exerciseId: e.id,
      type: e.type,
      wordInsightId: String(e.wordInsightId),
      word: e.word,
      prompt: e.prompt,
      options: e.options,
      imageUrl: undefined,
    })),
    startedAt: raw.createdAt ?? new Date().toISOString(),
    totalExercises: raw.exercises?.length ?? 0,
    completedExercises: (raw.exercises ?? []).filter((e: any) => e.answeredAt).length,
  };
}

// ─── User Insights ────────────────────────────────────────────────────────────

export async function getUserInsights(
  userId: string,
  params?: {
    status?: VocabularyStatus;
    language?: string;
  }
): Promise<WordInsightWithVocab[]> {
  const searchParams = new URLSearchParams();
  if (params?.status) searchParams.set('status', params.status);
  if (params?.language) searchParams.set('language', params.language);

  const query = searchParams.toString();
  const raw = await fetchAPI<any>(
    `/users/${userId}/insights${query ? `?${query}` : ''}`
  );

  const items: any[] = Array.isArray(raw) ? raw : raw.data ?? [];
  return items.map(mapInsightWithVocab);
}

// ─── User Summary ─────────────────────────────────────────────────────────────

export async function getUserSummary(userId: string): Promise<VocabularySummary> {
  const raw = await fetchAPI<any>(`/users/${userId}/summary`);

  const counts = raw.statusCounts ?? {};
  const totalWords = (counts.unknown ?? 0) + (counts.learning ?? 0) + (counts.known ?? 0) + (counts.ignored ?? 0);

  return {
    totalWords,
    unknown: counts.unknown ?? 0,
    learning: counts.learning ?? 0,
    known: counts.known ?? 0,
    ignored: counts.ignored ?? 0,
    recommendedForPractice: (raw.recommendedWords ?? []).map((w: any) => w.normalizedWord),
  };
}

// ─── Update Vocabulary Status ─────────────────────────────────────────────────

export async function updateVocabularyStatus(
  userId: string,
  insightId: string,
  status: VocabularyStatus
): Promise<{ message: string; vocabularyStatus: VocabularyStatus }> {
  const raw = await fetchAPI<any>(`/users/${userId}/vocabulary/${insightId}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });

  return {
    message: 'Updated',
    vocabularyStatus: raw.status ?? status,
  };
}

// ─── Create Practice Session ──────────────────────────────────────────────────

export async function createPracticeSession(
  userId: string,
  options?: {
    exerciseCount?: number;
    exerciseTypes?: ExerciseType[];
    difficulty?: 'easy' | 'medium' | 'hard';
  }
): Promise<PracticeSession> {
  const raw = await fetchAPI<any>(`/users/${userId}/sessions`, {
    method: 'POST',
    body: JSON.stringify({
      sourceLanguage: 'en',
      translationLanguage: 'es',
      limit: options?.exerciseCount ?? 5,
      exerciseTypes: options?.exerciseTypes ?? ['word_meaning', 'reverse_translation', 'word_to_image'],
    }),
  });

  return mapSession(raw);
}

// ─── Submit Exercise Attempt ──────────────────────────────────────────────────

export async function submitAttempt(
  sessionId: string,
  exerciseId: string,
  selectedOptionId: string,
  userId: string,
): Promise<AttemptResult> {
  const raw = await fetchAPI<any>(`/sessions/${sessionId}/attempts/${exerciseId}`, {
    method: 'POST',
    body: JSON.stringify({ userId, answer: selectedOptionId }),
  });

  return {
    correct: raw.isCorrect,
    correctAnswer: raw.correctOptionId,
    explanation: '',
    updatedVocabularyStatus: raw.newVocabularyStatus,
  };
}

// ─── Get Session Results ──────────────────────────────────────────────────────

export async function getSessionResults(sessionId: string, userId: string): Promise<SessionResults> {
  const raw = await fetchAPI<any>(`/sessions/${sessionId}/results?userId=${userId}`);

  const total = raw.totalExercises ?? 0;
  const correct = raw.correctCount ?? 0;
  const incorrect = raw.incorrectCount ?? 0;

  return {
    sessionId: raw.sessionId ?? sessionId,
    userId,
    totalExercises: total,
    correctAnswers: correct,
    incorrectAnswers: incorrect,
    score: total > 0 ? Math.round((correct / total) * 100) : 0,
    completedAt: new Date().toISOString(),
    exerciseResults: (raw.exercises ?? []).map((e: any) => ({
      exerciseId: e.id ?? '',
      word: e.word,
      correct: e.isCorrect ?? false,
      userAnswer: '',
      correctAnswer: '',
    })),
  };
}
