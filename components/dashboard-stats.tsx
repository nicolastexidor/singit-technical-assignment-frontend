'use client';

import useSWR from 'swr';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { getUserSummary } from '@/lib/api';
import type { VocabularySummary } from '@/lib/types';
import { BookOpen, GraduationCap, Brain, EyeOff } from 'lucide-react';

interface DashboardStatsProps {
  userId: string;
}

export function DashboardStats({ userId }: DashboardStatsProps) {
  const { data: summary, error, isLoading } = useSWR<VocabularySummary>(
    userId ? `summary-${userId}` : null,
    () => getUserSummary(userId)
  );

  if (isLoading) {
    return <DashboardStatsSkeleton />;
  }

  if (error) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <p className="text-destructive">Failed to load vocabulary summary. Make sure your backend is running on localhost:8080.</p>
        </CardContent>
      </Card>
    );
  }

  if (!summary) {
    return null;
  }

  const knownPercentage = summary.totalWords > 0 
    ? Math.round((summary.known / summary.totalWords) * 100) 
    : 0;
  
  const learningPercentage = summary.totalWords > 0 
    ? Math.round((summary.learning / summary.totalWords) * 100) 
    : 0;

  const stats = [
    {
      label: 'Unknown',
      value: summary.unknown,
      icon: BookOpen,
      color: 'text-muted-foreground',
      bgColor: 'bg-muted',
    },
    {
      label: 'Learning',
      value: summary.learning,
      icon: Brain,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      label: 'Known',
      value: summary.known,
      icon: GraduationCap,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
    {
      label: 'Ignored',
      value: summary.ignored,
      icon: EyeOff,
      color: 'text-muted-foreground',
      bgColor: 'bg-muted',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="bg-card border-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                  </div>
                  <div className={`rounded-lg p-3 ${stat.bgColor}`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Progress Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Words Mastered</span>
              <span className="font-medium text-success">{knownPercentage}%</span>
            </div>
            <Progress value={knownPercentage} className="h-2 bg-secondary" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Currently Learning</span>
              <span className="font-medium text-accent">{learningPercentage}%</span>
            </div>
            <Progress value={learningPercentage} className="h-2 bg-secondary" />
          </div>
          <div className="pt-4 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Total vocabulary: <span className="font-medium text-foreground">{summary.totalWords} words</span>
            </p>
            {summary.recommendedForPractice.length > 0 && (
              <p className="text-sm text-muted-foreground mt-2">
                Recommended for practice: <span className="font-medium text-primary">{summary.recommendedForPractice.length} words</span>
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function DashboardStatsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-16 bg-secondary" />
                  <Skeleton className="h-8 w-12 bg-secondary" />
                </div>
                <Skeleton className="h-12 w-12 rounded-lg bg-secondary" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="bg-card border-border">
        <CardHeader>
          <Skeleton className="h-6 w-40 bg-secondary" />
        </CardHeader>
        <CardContent className="space-y-6">
          <Skeleton className="h-2 w-full bg-secondary" />
          <Skeleton className="h-2 w-full bg-secondary" />
        </CardContent>
      </Card>
    </div>
  );
}
