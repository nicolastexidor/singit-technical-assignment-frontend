'use client';

import useSWR from 'swr';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { getSessionResults } from '@/lib/api';
import type { SessionResults } from '@/lib/types';
import { Trophy, CheckCircle, XCircle, RotateCcw, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ResultsViewProps {
  sessionId: string;
  userId: string;
  onRestart: () => void;
  onHome: () => void;
}

export function ResultsView({ sessionId, userId, onRestart, onHome }: ResultsViewProps) {
  const { data: results, error, isLoading } = useSWR<SessionResults>(
    sessionId ? `results-${sessionId}` : null,
    () => getSessionResults(sessionId, userId)
  );

  if (isLoading) {
    return <ResultsSkeleton />;
  }

  if (error || !results) {
    return (
      <Card className="max-w-md mx-auto bg-card border-border">
        <CardContent className="p-6 text-center">
          <p className="text-destructive mb-4">Failed to load results.</p>
          <Button onClick={onHome} variant="outline" className="border-border">
            Return Home
          </Button>
        </CardContent>
      </Card>
    );
  }

  const percentage = Math.round(results.score);
  const isExcellent = percentage >= 80;
  const isGood = percentage >= 60 && percentage < 80;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card className="bg-card border-border overflow-hidden">
        <div
          className={cn(
            'p-8 text-center',
            isExcellent && 'bg-success/10',
            isGood && 'bg-accent/10',
            !isExcellent && !isGood && 'bg-destructive/10'
          )}
        >
          <div
            className={cn(
              'mx-auto mb-4 rounded-full p-4 w-fit',
              isExcellent && 'bg-success/20',
              isGood && 'bg-accent/20',
              !isExcellent && !isGood && 'bg-destructive/20'
            )}
          >
            <Trophy
              className={cn(
                'h-12 w-12',
                isExcellent && 'text-success',
                isGood && 'text-accent',
                !isExcellent && !isGood && 'text-destructive'
              )}
            />
          </div>
          <h2 className="text-3xl font-bold text-foreground mb-2">
            {isExcellent ? 'Excellent!' : isGood ? 'Good Job!' : 'Keep Practicing!'}
          </h2>
          <p className="text-muted-foreground">
            You completed the practice session
          </p>
        </div>

        <CardContent className="p-6">
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center">
              <div className="text-4xl font-bold text-foreground">{percentage}%</div>
              <div className="text-sm text-muted-foreground">Score</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-success">{results.correctAnswers}</div>
              <div className="text-sm text-muted-foreground">Correct</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-destructive">{results.incorrectAnswers}</div>
              <div className="text-sm text-muted-foreground">Incorrect</div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={onRestart}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Practice Again
            </Button>
            <Button
              onClick={onHome}
              variant="outline"
              className="flex-1 border-border text-foreground hover:bg-secondary"
            >
              <Home className="h-4 w-4 mr-2" />
              Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Exercise Results</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {results.exerciseResults.map((result, index) => (
              <div
                key={result.exerciseId}
                className={cn(
                  'flex items-center justify-between p-3 rounded-lg border',
                  result.correct
                    ? 'bg-success/5 border-success/20'
                    : 'bg-destructive/5 border-destructive/20'
                )}
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground w-6">#{index + 1}</span>
                  <span className="font-medium text-foreground">{result.word}</span>
                </div>
                <div className="flex items-center gap-3">
                  {!result.correct && (
                    <div className="text-right text-sm">
                      <span className="text-muted-foreground">Your answer: </span>
                      <span className="text-destructive">{result.userAnswer}</span>
                      <span className="text-muted-foreground mx-1">|</span>
                      <span className="text-muted-foreground">Correct: </span>
                      <span className="text-success">{result.correctAnswer}</span>
                    </div>
                  )}
                  {result.correct ? (
                    <CheckCircle className="h-5 w-5 text-success" />
                  ) : (
                    <XCircle className="h-5 w-5 text-destructive" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card className="bg-card border-border">
        <div className="p-8">
          <div className="flex flex-col items-center">
            <Skeleton className="h-20 w-20 rounded-full bg-secondary mb-4" />
            <Skeleton className="h-8 w-48 bg-secondary mb-2" />
            <Skeleton className="h-4 w-64 bg-secondary" />
          </div>
        </div>
        <CardContent className="p-6">
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="text-center">
                <Skeleton className="h-10 w-16 mx-auto bg-secondary mb-2" />
                <Skeleton className="h-4 w-12 mx-auto bg-secondary" />
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-10 flex-1 bg-secondary" />
            <Skeleton className="h-10 flex-1 bg-secondary" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
