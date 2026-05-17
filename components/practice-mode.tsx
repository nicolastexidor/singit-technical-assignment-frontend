'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { createPracticeSession, submitAttempt } from '@/lib/api';
import type { PracticeSession, Exercise, AttemptResult, ExerciseType } from '@/lib/types';
import { Dumbbell, ArrowRight, CheckCircle, XCircle, Loader2, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PracticeModeProps {
  userId: string;
  onComplete: (sessionId: string) => void;
}

type PracticeState = 'setup' | 'practicing' | 'feedback';

export function PracticeMode({ userId, onComplete }: PracticeModeProps) {
  const [state, setState] = useState<PracticeState>('setup');
  const [session, setSession] = useState<PracticeSession | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AttemptResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [exerciseCount, setExerciseCount] = useState(5);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard' | 'all'>('all');

  const startSession = async () => {
    setIsLoading(true);
    try {
      const newSession = await createPracticeSession(userId, {
        exerciseCount,
        difficulty: difficulty !== 'all' ? difficulty : undefined,
      });
      setSession(newSession);
      setState('practicing');
      setCurrentIndex(0);
    } catch (error) {
      console.error('Failed to create session:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOptionSelect = (optionId: string) => {
    if (state === 'feedback') return;
    setSelectedOption(optionId);
  };

  const handleSubmit = async () => {
    if (!session || !selectedOption) return;

    setIsLoading(true);
    try {
      const currentExercise = session.exercises[currentIndex];
      const result = await submitAttempt(session._id, currentExercise.exerciseId, selectedOption, userId);
      setFeedback(result);
      setState('feedback');
    } catch (error) {
      console.error('Failed to submit attempt:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = () => {
    if (!session) return;

    if (currentIndex + 1 >= session.exercises.length) {
      onComplete(session._id);
    } else {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
      setFeedback(null);
      setState('practicing');
    }
  };

  if (state === 'setup') {
    return (
      <SetupScreen
        exerciseCount={exerciseCount}
        setExerciseCount={setExerciseCount}
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        onStart={startSession}
        isLoading={isLoading}
      />
    );
  }

  if (!session) return null;

  const currentExercise = session.exercises[currentIndex];
  const progress = ((currentIndex + (state === 'feedback' ? 1 : 0)) / session.exercises.length) * 100;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Badge variant="outline" className="border-primary text-primary">
          {currentIndex + 1} / {session.exercises.length}
        </Badge>
        <Progress value={progress} className="w-48 h-2 bg-secondary" />
      </div>

      <ExerciseCard
        exercise={currentExercise}
        selectedOption={selectedOption}
        feedback={feedback}
        state={state}
        onSelect={handleOptionSelect}
      />

      <div className="flex justify-end">
        {state === 'practicing' ? (
          <Button
            onClick={handleSubmit}
            disabled={!selectedOption || isLoading}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            Submit Answer
          </Button>
        ) : (
          <Button
            onClick={handleNext}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {currentIndex + 1 >= session.exercises.length ? 'See Results' : 'Next'}
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        )}
      </div>
    </div>
  );
}

interface SetupScreenProps {
  exerciseCount: number;
  setExerciseCount: (count: number) => void;
  difficulty: 'easy' | 'medium' | 'hard' | 'all';
  setDifficulty: (difficulty: 'easy' | 'medium' | 'hard' | 'all') => void;
  onStart: () => void;
  isLoading: boolean;
}

function SetupScreen({
  exerciseCount,
  setExerciseCount,
  difficulty,
  setDifficulty,
  onStart,
  isLoading,
}: SetupScreenProps) {
  return (
    <div className="max-w-md mx-auto">
      <Card className="bg-card border-border">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 rounded-full bg-primary/10 p-4">
            <Dumbbell className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl text-foreground">Start Practice Session</CardTitle>
          <p className="text-muted-foreground">
            Test your vocabulary knowledge with interactive exercises
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Number of Exercises</label>
            <div className="flex gap-2">
              {[5, 10, 15, 20].map((count) => (
                <Button
                  key={count}
                  variant={exerciseCount === count ? 'default' : 'outline'}
                  className={cn(
                    'flex-1',
                    exerciseCount === count
                      ? 'bg-primary text-primary-foreground'
                      : 'border-border text-foreground hover:bg-secondary'
                  )}
                  onClick={() => setExerciseCount(count)}
                >
                  {count}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Difficulty</label>
            <div className="flex gap-2">
              {(['all', 'easy', 'medium', 'hard'] as const).map((level) => (
                <Button
                  key={level}
                  variant={difficulty === level ? 'default' : 'outline'}
                  className={cn(
                    'flex-1 capitalize',
                    difficulty === level
                      ? 'bg-primary text-primary-foreground'
                      : 'border-border text-foreground hover:bg-secondary'
                  )}
                  onClick={() => setDifficulty(level)}
                >
                  {level}
                </Button>
              ))}
            </div>
          </div>

          <Button
            onClick={onStart}
            disabled={isLoading}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            size="lg"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            Start Practice
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

interface ExerciseCardProps {
  exercise: Exercise;
  selectedOption: string | null;
  feedback: AttemptResult | null;
  state: PracticeState;
  onSelect: (optionId: string) => void;
}

function ExerciseCard({
  exercise,
  selectedOption,
  feedback,
  state,
  onSelect,
}: ExerciseCardProps) {
  const exerciseTypeLabels: Record<ExerciseType, string> = {
    word_meaning: 'Word Meaning',
    reverse_translation: 'Reverse Translation',
    word_to_image: 'Word to Image',

  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="border-border text-muted-foreground">
            {exerciseTypeLabels[exercise.type]}
          </Badge>
          <span className="text-2xl font-bold text-primary">{exercise.word}</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-lg text-center text-foreground">{exercise.prompt}</p>

        {exercise.type === 'word_to_image' && exercise.imageUrl && (
          <div className="flex justify-center">
            <div className="relative w-48 h-48 rounded-lg overflow-hidden bg-secondary">
              <img
                src={exercise.imageUrl}
                alt="Exercise image"
                className="object-cover w-full h-full"
              />
            </div>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          {exercise.options.map((option) => {
            const isSelected = selectedOption === option.id;
            const showResult = state === 'feedback' && feedback;
            const isCorrect = showResult && option.id === feedback.correctAnswer;
            const isWrong = showResult && isSelected && !feedback.correct;

            return (
              <Button
                key={option.id}
                variant="outline"
                className={cn(
                  'h-auto min-h-16 p-4 text-left justify-start whitespace-normal',
                  'border-border hover:border-primary hover:bg-secondary',
                  isSelected && !showResult && 'border-primary bg-primary/10! hover:bg-primary/10!',
                  isSelected && !showResult && exercise.type === 'word_to_image' && 'ring-2 ring-primary',
                  isCorrect && 'border-success bg-success/10! text-success hover:bg-success/10!',
                  isCorrect && exercise.type === 'word_to_image' && 'ring-2 ring-success',
                  isWrong && 'border-destructive bg-destructive/10! text-destructive hover:bg-destructive/10!',
                  isWrong && exercise.type === 'word_to_image' && 'ring-2 ring-destructive',
                )}
                onClick={() => onSelect(option.id)}
                disabled={state === 'feedback'}
              >
                <div className="flex items-center gap-3 w-full">
                  {option.imageUrl ? (
                    exercise.type === 'word_to_image' ? (
                      <div className="relative w-full h-40 rounded bg-secondary overflow-hidden">
                        <img
                          src={option.imageUrl}
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="relative w-12 h-12 rounded bg-secondary overflow-hidden flex-shrink-0">
                        <img
                          src={option.imageUrl}
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      </div>
                    )
                  ) : null}
                  {exercise.type !== 'word_to_image' && <span className="flex-1">{option.text}</span>}
                  {showResult && isCorrect && (
                    <CheckCircle className="h-5 w-5 text-success flex-shrink-0" />
                  )}
                  {showResult && isWrong && (
                    <XCircle className="h-5 w-5 text-destructive flex-shrink-0" />
                  )}
                </div>
              </Button>
            );
          })}
        </div>

        {state === 'feedback' && feedback && (
          <div
            className={cn(
              'p-4 rounded-lg',
              feedback.correct ? 'bg-success/10 border border-success/20' : 'bg-destructive/10 border border-destructive/20'
            )}
          >
            <div className="flex items-center gap-2 mb-2">
              {feedback.correct ? (
                <CheckCircle className="h-5 w-5 text-success" />
              ) : (
                <XCircle className="h-5 w-5 text-destructive" />
              )}
              <span className={cn('font-medium', feedback.correct ? 'text-success' : 'text-destructive')}>
                {feedback.correct ? 'Correct!' : 'Incorrect'}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{feedback.explanation}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
