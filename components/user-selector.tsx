'use client';

import { useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

const USERS = [
  { id: 'user_001', name: 'Alex (Intermediate)', level: 'intermediate' },
  { id: 'user_002', name: 'Jordan (Beginner)', level: 'beginner' },
  { id: 'user_003', name: 'Sam (Advanced)', level: 'advanced' },
];

interface UserSelectorProps {
  value: string;
  onChange: (userId: string) => void;
}

export function UserSelector({ value, onChange }: UserSelectorProps) {
  return (
    <div className="flex items-center gap-3">
      <Label htmlFor="user-select" className="text-sm text-muted-foreground whitespace-nowrap">
        Learning as:
      </Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id="user-select" className="w-48 bg-secondary border-border">
          <SelectValue placeholder="Select user" />
        </SelectTrigger>
        <SelectContent>
          {USERS.map((user) => (
            <SelectItem key={user.id} value={user.id}>
              {user.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export { USERS };
