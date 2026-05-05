/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CatProfile {
  id: string;
  name: string;
  breed: string;
  birthday: string;
  gender: 'male' | 'female' | 'other';
  weight: number;
  photo?: string;
}

export type TaskType = 'feed' | 'litter' | 'water' | 'play' | 'medical' | 'other';

export interface Task {
  id: string;
  title: string;
  type: TaskType;
  completedDays: Record<string, boolean>; // date string "YYYY-MM-DD" -> status
  reminderTime?: string;
}

export interface HealthEvent {
  id: string;
  date: string;
  type: 'vaccine' | 'deworm' | 'checkup' | 'other';
  note: string;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
}
