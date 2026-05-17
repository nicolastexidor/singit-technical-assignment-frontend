'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/header';
import { UserSelector } from '@/components/user-selector';
import { WordList } from '@/components/word-list';

export default function WordsPage() {
  const [userId, setUserId] = useState('user_001');

  useEffect(() => {
    const stored = localStorage.getItem('singit-user');
    if (stored) setUserId(stored);
  }, []);

  const handleUserChange = (newUserId: string) => {
    setUserId(newUserId);
    localStorage.setItem('singit-user', newUserId);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Vocabulary</h1>
            <p className="text-muted-foreground">Browse and manage your word collection</p>
          </div>
          <UserSelector value={userId} onChange={handleUserChange} />
        </div>

        <WordList userId={userId} />
      </main>
    </div>
  );
}
