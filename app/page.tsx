'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/header';
import { UserSelector } from '@/components/user-selector';
import { DashboardStats } from '@/components/dashboard-stats';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Dumbbell, BookOpen } from 'lucide-react';

export default function HomePage() {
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
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground">Track your vocabulary progress</p>
          </div>
          <UserSelector value={userId} onChange={handleUserChange} />
        </div>

        <DashboardStats userId={userId} />

        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/practice">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Dumbbell className="h-4 w-4 mr-2" />
              Start Practice
            </Button>
          </Link>
          <Link href="/words">
            <Button variant="outline" className="border-border text-foreground hover:bg-secondary">
              <BookOpen className="h-4 w-4 mr-2" />
              Browse Words
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
