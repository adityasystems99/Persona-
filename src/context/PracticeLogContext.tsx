import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useDSA } from './DSAContext';
import { getTodayDateString } from '../data/initialData';
import { CustomPracticeQuestion, CustomPracticeTopic, DsaPracticeLog } from '../types/practice';
import {
  deleteCustomQuestion, deleteDsaPractice, fetchPracticeData, upsertCustomQuestion,
  upsertCustomTopic, upsertDsaPractice,
} from '../lib/practiceSupabase';

interface PracticeLogContextValue {
  dsaLogs: DsaPracticeLog[];
  customTopics: CustomPracticeTopic[];
  customQuestions: CustomPracticeQuestion[];
  isLoading: boolean;
  error: string | null;
  cloudAvailable: boolean;
  addOrUpdateDsaLog: (entry: DsaPracticeLog) => Promise<void>;
  removeDsaLog: (id: string) => Promise<void>;
  addOrUpdateCustomTopic: (topic: CustomPracticeTopic) => Promise<void>;
  addOrUpdateCustomQuestion: (entry: CustomPracticeQuestion) => Promise<void>;
  removeCustomQuestion: (id: string) => Promise<void>;
}

const STORAGE_KEY = 'algopulse_practice_logs_v1';
const PracticeLogContext = createContext<PracticeLogContextValue | undefined>(undefined);
const readLocal = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; } };
const writeLocal = (data: object) => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* local fallback is best effort */ } };

export const PracticeLogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useDSA();
  const local = readLocal();
  const [dsaLogs, setDsaLogs] = useState<DsaPracticeLog[]>(local.dsa || []);
  const [customTopics, setCustomTopics] = useState<CustomPracticeTopic[]>(local.topics || []);
  const [customQuestions, setCustomQuestions] = useState<CustomPracticeQuestion[]>(local.questions || []);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cloudAvailable = Boolean(currentUser);

  useEffect(() => { writeLocal({ dsa: dsaLogs, topics: customTopics, questions: customQuestions }); }, [dsaLogs, customTopics, customQuestions]);
  useEffect(() => {
    if (!currentUser) return;
    setIsLoading(true); setError(null);
    fetchPracticeData(currentUser.id).then((data) => {
      setDsaLogs(data.dsa); setCustomTopics(data.topics); setCustomQuestions(data.questions);
    }).catch((err: unknown) => setError(err instanceof Error ? err.message : 'Unable to load practice records.'))
      .finally(() => setIsLoading(false));
  }, [currentUser]);

  const sync = useCallback(async (operation: () => Promise<void>) => {
    if (!currentUser) { setError('Practice records are currently saved locally. Sign in to persist them in Supabase.'); return; }
    try { setError(null); await operation(); } catch (err) { const message = err instanceof Error ? err.message : 'Supabase could not save this record.'; setError(message); throw err; }
  }, [currentUser]);

  const addOrUpdateDsaLog = async (entry: DsaPracticeLog) => {
    setDsaLogs((previous) => [entry, ...previous.filter((item) => item.id !== entry.id)]);
    await sync(() => upsertDsaPractice(entry, currentUser!.id));
  };
  const removeDsaLog = async (id: string) => {
    setDsaLogs((previous) => previous.filter((item) => item.id !== id));
    await sync(() => deleteDsaPractice(id, currentUser!.id));
  };
  const addOrUpdateCustomTopic = async (topic: CustomPracticeTopic) => {
    setCustomTopics((previous) => [topic, ...previous.filter((item) => item.id !== topic.id)]);
    await sync(() => upsertCustomTopic(topic, currentUser!.id));
  };
  const addOrUpdateCustomQuestion = async (entry: CustomPracticeQuestion) => {
    setCustomQuestions((previous) => [entry, ...previous.filter((item) => item.id !== entry.id)]);
    await sync(() => upsertCustomQuestion(entry, currentUser!.id));
  };
  const removeCustomQuestion = async (id: string) => {
    setCustomQuestions((previous) => previous.filter((item) => item.id !== id));
    await sync(() => deleteCustomQuestion(id, currentUser!.id));
  };

  return <PracticeLogContext.Provider value={{ dsaLogs, customTopics, customQuestions, isLoading, error, cloudAvailable, addOrUpdateDsaLog, removeDsaLog, addOrUpdateCustomTopic, addOrUpdateCustomQuestion, removeCustomQuestion }}>{children}</PracticeLogContext.Provider>;
};

export const usePracticeLogs = () => {
  const context = useContext(PracticeLogContext);
  if (!context) throw new Error('usePracticeLogs must be used inside PracticeLogProvider');
  return context;
};

export const createPracticeId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
export const defaultPracticeDate = getTodayDateString;
