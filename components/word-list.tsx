'use client';

import { useState } from 'react';
import useSWR, { mutate } from 'swr';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { getUserInsights, updateVocabularyStatus } from '@/lib/api';
import type { WordInsightWithVocab, VocabularyStatus } from '@/lib/types';
import { Search, Music, BookOpen, Brain, GraduationCap, EyeOff } from 'lucide-react';

interface WordListProps {
  userId: string;
}

const statusConfig: Record<VocabularyStatus, { label: string; icon: typeof BookOpen; color: string }> = {
  unknown: { label: 'Unknown', icon: BookOpen, color: 'bg-muted text-muted-foreground' },
  learning: { label: 'Learning', icon: Brain, color: 'bg-accent/20 text-accent' },
  known: { label: 'Known', icon: GraduationCap, color: 'bg-success/20 text-success' },
  ignored: { label: 'Ignored', icon: EyeOff, color: 'bg-muted text-muted-foreground' },
};

const difficultyColors = {
  easy: 'bg-success/20 text-success',
  medium: 'bg-accent/20 text-accent',
  hard: 'bg-destructive/20 text-destructive',
};

export function WordList({ userId }: WordListProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<VocabularyStatus | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');

  const { data: words, error, isLoading } = useSWR<WordInsightWithVocab[]>(
    userId ? `insights-${userId}-${statusFilter}-${difficultyFilter}-${search}` : null,
    () => getUserInsights(userId, {
      status: statusFilter !== 'all' ? statusFilter : undefined,
      difficulty: difficultyFilter !== 'all' ? difficultyFilter as 'easy' | 'medium' | 'hard' : undefined,
      search: search || undefined,
    }),
    { revalidateOnFocus: false }
  );

  const handleStatusChange = async (wordId: string, newStatus: VocabularyStatus) => {
    try {
      await updateVocabularyStatus(userId, wordId, newStatus);
      mutate(`insights-${userId}-${statusFilter}-${difficultyFilter}-${search}`);
      mutate(`summary-${userId}`);
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  if (isLoading) {
    return <WordListSkeleton />;
  }

  if (error) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <p className="text-destructive">Failed to load words. Make sure your backend is running on localhost:3000.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search words..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-secondary border-border"
          />
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as VocabularyStatus | 'all')}>
            <SelectTrigger className="w-32 bg-secondary border-border">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="unknown">Unknown</SelectItem>
              <SelectItem value="learning">Learning</SelectItem>
              <SelectItem value="known">Known</SelectItem>
              <SelectItem value="ignored">Ignored</SelectItem>
            </SelectContent>
          </Select>
          <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
            <SelectTrigger className="w-32 bg-secondary border-border">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {!words || words.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No words found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {words.map((word) => (
            <WordCard 
              key={word._id} 
              word={word} 
              onStatusChange={handleStatusChange} 
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface WordCardProps {
  word: WordInsightWithVocab;
  onStatusChange: (wordId: string, status: VocabularyStatus) => void;
}

function WordCard({ word, onStatusChange }: WordCardProps) {
  const status = statusConfig[word.vocabularyStatus];
  const StatusIcon = status.icon;

  return (
    <Card className="bg-card border-border hover:border-primary/50 transition-colors">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-foreground">{word.word}</h3>
            <p className="text-sm text-primary">{word.translation}</p>
          </div>
          <Badge className={difficultyColors[word.difficulty]}>
            {word.difficulty}
          </Badge>
        </div>

        <p className="text-sm text-muted-foreground italic">
          {'"'}{word.exampleSentence}{'"'}
        </p>

        {word.songReferences && word.songReferences.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Music className="h-3 w-3" />
            <span>{word.songReferences[0].artist} - {word.songReferences[0].title}</span>
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div className="flex items-center gap-1">
            <StatusIcon className={`h-4 w-4 ${status.color.split(' ')[1]}`} />
            <span className="text-xs text-muted-foreground">{status.label}</span>
          </div>
          <div className="flex gap-1">
            {(['unknown', 'learning', 'known', 'ignored'] as VocabularyStatus[]).map((s) => {
              const config = statusConfig[s];
              const Icon = config.icon;
              const isActive = word.vocabularyStatus === s;
              return (
                <Button
                  key={s}
                  variant="ghost"
                  size="sm"
                  className={`h-8 w-8 p-0 ${isActive ? config.color : 'text-muted-foreground hover:text-foreground'}`}
                  onClick={() => onStatusChange(word._id, s)}
                  title={config.label}
                >
                  <Icon className="h-4 w-4" />
                </Button>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function WordListSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Skeleton className="h-10 flex-1 bg-secondary" />
        <div className="flex gap-2">
          <Skeleton className="h-10 w-32 bg-secondary" />
          <Skeleton className="h-10 w-32 bg-secondary" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Card key={i} className="bg-card border-border">
            <CardContent className="p-4 space-y-4">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-6 w-24 bg-secondary" />
                  <Skeleton className="h-4 w-16 bg-secondary" />
                </div>
                <Skeleton className="h-6 w-16 bg-secondary" />
              </div>
              <Skeleton className="h-12 w-full bg-secondary" />
              <Skeleton className="h-4 w-32 bg-secondary" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
