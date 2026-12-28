import { supabase } from './supabase';
import { CustomPracticeQuestion, CustomPracticeTopic, DsaPracticeLog } from '../types/practice';

const now = () => new Date().toISOString();

export const mapDsaPracticeToRow = (entry: DsaPracticeLog, userId: string) => ({
  id: entry.id, user_id: userId, practice_date: entry.practiceDate, title: entry.title,
  platform: entry.platform, problem_number: entry.problemNumber || null, url: entry.url || null,
  topic: entry.topic, difficulty: entry.difficulty, status: entry.status,
  time_spent_minutes: entry.timeSpentMinutes, notes: entry.notes || null, updated_at: now(),
});

export const mapRowToDsaPractice = (row: any): DsaPracticeLog => ({
  id: row.id, practiceDate: row.practice_date, title: row.title, platform: row.platform,
  problemNumber: row.problem_number || undefined, url: row.url || undefined, topic: row.topic,
  difficulty: row.difficulty, status: row.status, timeSpentMinutes: row.time_spent_minutes || 0,
  notes: row.notes || undefined, createdAt: row.created_at, updatedAt: row.updated_at,
});

export const mapCustomTopicToRow = (topic: CustomPracticeTopic, userId: string) => ({
  id: topic.id, user_id: userId, name: topic.name, updated_at: now(),
});

export const mapRowToCustomTopic = (row: any): CustomPracticeTopic => ({
  id: row.id, name: row.name, createdAt: row.created_at, updatedAt: row.updated_at,
});

export const mapCustomQuestionToRow = (entry: CustomPracticeQuestion, userId: string) => ({
  id: entry.id, user_id: userId, topic_id: entry.topicId, practice_date: entry.practiceDate,
  title: entry.title, platform: entry.platform, problem_number: entry.problemNumber || null,
  url: entry.url || null, notes: entry.notes || null, updated_at: now(),
});

export const mapRowToCustomQuestion = (row: any, topicName: string): CustomPracticeQuestion => ({
  id: row.id, topicId: row.topic_id, topicName, practiceDate: row.practice_date, title: row.title,
  platform: row.platform, problemNumber: row.problem_number || undefined, url: row.url || undefined,
  notes: row.notes || undefined, createdAt: row.created_at, updatedAt: row.updated_at,
});

const requireCloud = () => { if (!supabase) throw new Error('Supabase is not configured. Sign in after configuring the project to persist practice records in the cloud.'); return supabase; };

export const fetchPracticeData = async (userId: string) => {
  const client = requireCloud();
  const [dsa, topics, questions] = await Promise.all([
    client.from('dsa_practice_logs').select('*').eq('user_id', userId).order('practice_date', { ascending: false }).order('created_at', { ascending: false }),
    client.from('custom_practice_topics').select('*').eq('user_id', userId).order('name'),
    client.from('custom_practice_questions').select('*').eq('user_id', userId).order('practice_date', { ascending: false }).order('created_at', { ascending: false }),
  ]);
  const error = dsa.error || topics.error || questions.error;
  if (error) throw error;
  const topicRows = topics.data || [];
  const topicMap = new Map(topicRows.map((topic) => [topic.id, topic.name]));
  return {
    dsa: (dsa.data || []).map(mapRowToDsaPractice),
    topics: topicRows.map(mapRowToCustomTopic),
    questions: (questions.data || []).map((row) => mapRowToCustomQuestion(row, topicMap.get(row.topic_id) || 'Unknown topic')),
  };
};

export const upsertDsaPractice = async (entry: DsaPracticeLog, userId: string) => { const client = requireCloud(); const { error } = await client.from('dsa_practice_logs').upsert(mapDsaPracticeToRow(entry, userId)); if (error) throw error; };
export const deleteDsaPractice = async (id: string, userId: string) => { const client = requireCloud(); const { error } = await client.from('dsa_practice_logs').delete().eq('id', id).eq('user_id', userId); if (error) throw error; };
export const upsertCustomTopic = async (topic: CustomPracticeTopic, userId: string) => { const client = requireCloud(); const { error } = await client.from('custom_practice_topics').upsert(mapCustomTopicToRow(topic, userId)); if (error) throw error; };
export const upsertCustomQuestion = async (entry: CustomPracticeQuestion, userId: string) => { const client = requireCloud(); const { error } = await client.from('custom_practice_questions').upsert(mapCustomQuestionToRow(entry, userId)); if (error) throw error; };
export const deleteCustomQuestion = async (id: string, userId: string) => { const client = requireCloud(); const { error } = await client.from('custom_practice_questions').delete().eq('id', id).eq('user_id', userId); if (error) throw error; };
