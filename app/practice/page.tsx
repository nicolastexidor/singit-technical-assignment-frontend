'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { UserSelector } from '@/components/user-selector';
import { PracticeMode } from '@/components/practice-mode';
import { ResultsView } from '@/components/results-view';

type ViewState = 'practice' | 'results';

export default function PracticePage() {
  const router = useRouter();
  const [userId, setUserId] = useState('user_001');
  const [view, setView] = useState<ViewState>('practice');
  const [completedSessionId, setCompletedSessionId] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('singit-user');
    if (stored) setUserId(stored);
  }, []);

  const handleUserChange = (newUserId: string) => {
    setUserId(newUserId);
    localStorage.setItem('singit-user', newUserId);
    setView('practice');
    setCompletedSessionId(null);
  };

  const handleComplete = (sessionId: string) => {
    setCompletedSessionId(sessionId);
    setView('results');
  };

  const handleRestart = () => {
    setView('practice');
    setCompletedSessionId(null);
  };

  const handleHome = () => {
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {view === 'practice' ? 'Practice' : 'Results'}
            </h1>
            <p className="text-muted-foreground">
              {view === 'practice'
                ? 'Test your vocabulary knowledge'
                : 'Review your session performance'}
            </p>
          </div>
          <UserSelector value={userId} onChange={handleUserChange} />
        </div>

        {view === 'practice' ? (
          <PracticeMode userId={userId} onComplete={handleComplete} />
        ) : completedSessionId ? (
          <ResultsView
            sessionId={completedSessionId}
            userId={userId}
            onRestart={handleRestart}
            onHome={handleHome}
          />
        ) : null}
      </main>
    </div>
  );
}
