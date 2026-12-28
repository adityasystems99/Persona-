import { Difficulty } from './dsa';

export type PracticeStatus = 'Solved' | 'Attempted' | 'Needs Review' | 'Skipped';

export interface DsaPracticeLog {
  id: string;
  practiceDate: string;
  title: string;
  platform: string;
  problemNumber?: string;
  url?: string;
  topic: string;
  difficulty: Difficulty;
  status: PracticeStatus;
  timeSpentMinutes: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomPracticeTopic {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomPracticeQuestion {
  id: string;
  topicId: string;
  topicName: string;
  practiceDate: string;
  title: string;
  platform: string;
  problemNumber?: string;
  url?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}
