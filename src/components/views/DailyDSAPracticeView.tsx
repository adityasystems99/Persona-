import React, { useMemo, useState } from 'react';
import { CalendarDays, Check, Clock3, Edit3, ListChecks, Plus, Search, Trash2 } from 'lucide-react';
import { DSA_TOPIC_CATALOG } from '../../data/dsaTopics';
import { getTodayDateString } from '../../data/initialData';
import { createPracticeId, usePracticeLogs } from '../../context/PracticeLogContext';
import { CustomPracticeQuestion, DsaPracticeLog } from '../../types/practice';
import { Difficulty } from '../../types/dsa';

const fieldClass = 'w-full rounded-xl border border-violet-500/20 bg-[#080918] px-3 py-2 text-sm text-white focus:border-violet-400 focus:outline-none';
const platforms = ['LeetCode', 'Codeforces', 'GeeksforGeeks', 'CodeChef', 'HackerRank', 'Other'];
const statuses = ['Solved', 'Attempted', 'Needs Review', 'Skipped'] as const;

const emptyDsa = (): DsaPracticeLog => ({
  id: '', practiceDate: getTodayDateString(), title: '', platform: 'LeetCode',
  topic: DSA_TOPIC_CATALOG[0], difficulty: 'Medium', status: 'Solved',
  timeSpentMinutes: 0, notes: '', createdAt: '', updatedAt: '',
});

const emptyCustom = (): CustomPracticeQuestion => ({
  id: '', topicId: '', topicName: '', practiceDate: getTodayDateString(), title: '',
  platform: 'Other', problemNumber: '', url: '', notes: '', createdAt: '', updatedAt: '',
});

const Field: React.FC<{ label: string; children: React.ReactNode; className?: string }> = ({ label, children, className = '' }) => (
  <label className={`space-y-1 ${className}`}>
    <span className="block text-[11px] font-bold uppercase tracking-wide text-slate-400">{label}</span>
    {children}
  </label>
);

export const DailyDSAPracticeView: React.FC = () => {
  const {
    dsaLogs, customTopics, customQuestions, isLoading, error, cloudAvailable,
    addOrUpdateDsaLog, removeDsaLog, addOrUpdateCustomTopic,
    addOrUpdateCustomQuestion, removeCustomQuestion,
  } = usePracticeLogs();
  const [dsaForm, setDsaForm] = useState<DsaPracticeLog>(emptyDsa);
  const [customForm, setCustomForm] = useState<CustomPracticeQuestion>(emptyCustom);
  const [customOpen, setCustomOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ date: '', topic: '', platform: '', difficulty: '', status: '' });

  const updateFilter = (key: keyof typeof filters, value: string) => setFilters((previous) => ({ ...previous, [key]: value }));
  const confirmDelete = (label: string, action: () => Promise<void>) => {
    if (window.confirm(`Delete “${label}”? This cannot be undone.`)) void action();
  };

  const saveDsa = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!dsaForm.title.trim()) return;
    const timestamp = new Date().toISOString();
    await addOrUpdateDsaLog({
      ...dsaForm,
      id: dsaForm.id || createPracticeId('dsa'),
      title: dsaForm.title.trim(),
      createdAt: dsaForm.createdAt || timestamp,
      updatedAt: timestamp,
    });
    setDsaForm(emptyDsa());
  };

  const saveCustom = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!customForm.title.trim() || !customForm.topicName.trim()) return;
    const timestamp = new Date().toISOString();
    let topic = customTopics.find((item) => item.name.toLowerCase() === customForm.topicName.trim().toLowerCase());
    if (!topic) {
      topic = { id: createPracticeId('custom-topic'), name: customForm.topicName.trim(), createdAt: timestamp, updatedAt: timestamp };
      await addOrUpdateCustomTopic(topic);
    }
    await addOrUpdateCustomQuestion({
      ...customForm,
      id: customForm.id || createPracticeId('custom-question'),
      topicId: topic.id,
      topicName: topic.name,
      title: customForm.title.trim(),
      createdAt: customForm.createdAt || timestamp,
      updatedAt: timestamp,
    });
    setCustomForm(emptyCustom());
  };

  const filteredDsa = useMemo(() => dsaLogs.filter((entry) => {
    const haystack = `${entry.title} ${entry.problemNumber || ''} ${entry.notes || ''}`.toLowerCase();
    return (!search || haystack.includes(search.toLowerCase())) &&
      (!filters.date || entry.practiceDate === filters.date) &&
      (!filters.topic || entry.topic === filters.topic) &&
      (!filters.platform || entry.platform === filters.platform) &&
      (!filters.difficulty || entry.difficulty === filters.difficulty) &&
      (!filters.status || entry.status === filters.status);
  }), [dsaLogs, filters, search]);

  const groupedDsa = useMemo(() => filteredDsa.reduce<Record<string, DsaPracticeLog[]>>((groups, entry) => {
    (groups[entry.practiceDate] ||= []).push(entry);
    return groups;
  }, {}), [filteredDsa]);
  const groupedCustom = useMemo(() => customQuestions.reduce<Record<string, CustomPracticeQuestion[]>>((groups, entry) => {
    (groups[entry.practiceDate] ||= []).push(entry);
    return groups;
  }, {}), [customQuestions]);
  const historyDates = [...new Set([...Object.keys(groupedDsa), ...Object.keys(groupedCustom)])].sort((a, b) => b.localeCompare(a));

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="card-soft border border-violet-500/20 bg-gradient-to-br from-[#10122b]/90 to-[#0d0f22]/90 p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-violet-300"><ListChecks size={20} /><h1 className="text-xl font-extrabold text-white">Daily DSA Practice Log</h1></div>
            <p className="mt-1 text-xs text-slate-400">Track questions by date while keeping custom study topics separate from the seeded catalog.</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${cloudAvailable ? 'bg-emerald-500/10 text-emerald-300' : 'bg-amber-500/10 text-amber-300'}`}>
            {cloudAvailable ? 'Supabase connected' : 'Local fallback — sign in to sync'}
          </span>
        </div>
      </div>

      {error && <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 text-xs text-rose-200">{error}</div>}

      <form onSubmit={saveDsa} className="card-soft space-y-4 border border-violet-500/20 bg-[#0c0e22]/90 p-5">
        <h2 className="font-bold text-white">{dsaForm.id ? 'Edit practice record' : 'Log a question'}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Practice date"><input className={fieldClass} type="date" required value={dsaForm.practiceDate} onChange={(e) => setDsaForm({ ...dsaForm, practiceDate: e.target.value })} /></Field>
          <Field label="Question title"><input className={fieldClass} required placeholder="e.g. Two Sum" value={dsaForm.title} onChange={(e) => setDsaForm({ ...dsaForm, title: e.target.value })} /></Field>
          <Field label="Platform"><select className={fieldClass} value={dsaForm.platform} onChange={(e) => setDsaForm({ ...dsaForm, platform: e.target.value })}>{platforms.map((item) => <option key={item}>{item}</option>)}</select></Field>
          <Field label="Problem number"><input className={fieldClass} placeholder="LeetCode #1" value={dsaForm.problemNumber || ''} onChange={(e) => setDsaForm({ ...dsaForm, problemNumber: e.target.value })} /></Field>
          <Field label="DSA topic"><select className={fieldClass} value={dsaForm.topic} onChange={(e) => setDsaForm({ ...dsaForm, topic: e.target.value })}>{DSA_TOPIC_CATALOG.map((item) => <option key={item}>{item}</option>)}</select></Field>
          <Field label="Difficulty"><select className={fieldClass} value={dsaForm.difficulty} onChange={(e) => setDsaForm({ ...dsaForm, difficulty: e.target.value as Difficulty })}>{(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((item) => <option key={item}>{item}</option>)}</select></Field>
          <Field label="Status / outcome"><select className={fieldClass} value={dsaForm.status} onChange={(e) => setDsaForm({ ...dsaForm, status: e.target.value as DsaPracticeLog['status'] })}>{statuses.map((item) => <option key={item}>{item}</option>)}</select></Field>
          <Field label="Time spent (minutes)"><input className={fieldClass} type="number" min="0" value={dsaForm.timeSpentMinutes} onChange={(e) => setDsaForm({ ...dsaForm, timeSpentMinutes: Number(e.target.value) })} /></Field>
          <Field label="Question URL"><input className={fieldClass} type="url" placeholder="https://..." value={dsaForm.url || ''} onChange={(e) => setDsaForm({ ...dsaForm, url: e.target.value })} /></Field>
          <Field label="Notes" className="sm:col-span-2"><textarea className={fieldClass} rows={2} value={dsaForm.notes || ''} onChange={(e) => setDsaForm({ ...dsaForm, notes: e.target.value })} /></Field>
        </div>
        <div className="flex gap-2"><button className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-bold text-white"><Check size={15} className="mr-1 inline" />{dsaForm.id ? 'Update record' : 'Save record'}</button>{dsaForm.id && <button type="button" onClick={() => setDsaForm(emptyDsa())} className="rounded-xl border border-violet-500/20 px-4 py-2 text-sm text-slate-300">Cancel</button>}</div>
      </form>

      <div className="card-soft border border-violet-500/20 bg-[#0c0e22]/90 p-5">
        <div className="mb-4 flex flex-col gap-3">
          <div className="flex items-center gap-2"><Search size={15} className="text-violet-300" /><h2 className="font-bold text-white">Daily history</h2></div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-6">
            <input className={`${fieldClass} lg:col-span-2`} placeholder="Search title, number, or notes" value={search} onChange={(e) => setSearch(e.target.value)} />
            <input title="Filter by date" className={fieldClass} type="date" value={filters.date} onChange={(e) => updateFilter('date', e.target.value)} />
            <select title="Filter by topic" className={fieldClass} value={filters.topic} onChange={(e) => updateFilter('topic', e.target.value)}><option value="">All topics</option>{DSA_TOPIC_CATALOG.map((item) => <option key={item}>{item}</option>)}</select>
            <select title="Filter by platform" className={fieldClass} value={filters.platform} onChange={(e) => updateFilter('platform', e.target.value)}><option value="">All platforms</option>{platforms.map((item) => <option key={item}>{item}</option>)}</select>
            <select title="Filter by difficulty" className={fieldClass} value={filters.difficulty} onChange={(e) => updateFilter('difficulty', e.target.value)}><option value="">All difficulty</option>{(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((item) => <option key={item}>{item}</option>)}</select>
            <select title="Filter by status" className={fieldClass} value={filters.status} onChange={(e) => updateFilter('status', e.target.value)}><option value="">All statuses</option>{statuses.map((item) => <option key={item}>{item}</option>)}</select>
          </div>
        </div>
        {isLoading ? <p className="py-8 text-center text-sm text-slate-400">Loading practice history…</p> : historyDates.length === 0 ? <p className="py-8 text-center text-sm text-slate-400">No matching practice records yet.</p> : <div className="space-y-5">{historyDates.map((date) => <section key={date}><h3 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-300"><CalendarDays size={14} />{date}</h3><div className="space-y-2">{(groupedDsa[date] || []).map((entry) => <div key={entry.id} className="rounded-xl border border-violet-500/10 bg-[#090a18] p-3"><div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between"><div><p className="font-bold text-white">{entry.title} {entry.problemNumber && <span className="text-violet-300">#{entry.problemNumber.replace(/^#/, '')}</span>}</p><p className="text-xs text-slate-400">{entry.platform} · {entry.topic} · {entry.difficulty} · {entry.status} · <Clock3 size={12} className="inline" /> {entry.timeSpentMinutes}m</p>{entry.notes && <p className="mt-2 text-xs text-slate-400">{entry.notes}</p>}</div><div className="flex gap-1"><button title="Edit" onClick={() => setDsaForm(entry)} className="rounded-lg p-2 text-slate-400 hover:text-white"><Edit3 size={14} /></button><button title="Delete" onClick={() => confirmDelete(entry.title, () => removeDsaLog(entry.id))} className="rounded-lg p-2 text-rose-300"><Trash2 size={14} /></button></div></div></div>)}{(groupedCustom[date] || []).map((entry) => <div key={entry.id} className="rounded-xl border border-amber-500/10 bg-[#090a18] p-3"><div className="flex items-center justify-between gap-2"><div><p className="font-bold text-white">{entry.title}</p><p className="text-xs text-amber-200">Custom: {entry.topicName} · {entry.platform}{entry.problemNumber && ` · ${entry.problemNumber}`}</p>{entry.notes && <p className="mt-2 text-xs text-slate-400">{entry.notes}</p>}</div><div className="flex gap-1"><button title="Edit" onClick={() => { setCustomForm(entry); setCustomOpen(true); }} className="rounded-lg p-2 text-slate-400 hover:text-white"><Edit3 size={14} /></button><button title="Delete" onClick={() => confirmDelete(entry.title, () => removeCustomQuestion(entry.id))} className="rounded-lg p-2 text-rose-300"><Trash2 size={14} /></button></div></div></div>)}</div></section>)}</div>}
      </div>

      <div className="card-soft border border-amber-500/20 bg-[#0c0e22]/90 p-5">
        <div className="flex items-center justify-between"><div><h2 className="font-bold text-white">Custom-topic question log</h2><p className="text-xs text-slate-400">Custom records stay separate from the seeded DSA catalog and also appear in daily history.</p></div><button onClick={() => setCustomOpen(!customOpen)} className="rounded-xl border border-amber-500/30 px-3 py-2 text-xs font-bold text-amber-200"><Plus size={14} className="mr-1 inline" />{customOpen ? 'Close' : 'Add question'}</button></div>
        {customOpen && <form onSubmit={saveCustom} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"><Field label="Custom topic"><input className={fieldClass} list="custom-topics" required placeholder="e.g. System Design" value={customForm.topicName} onChange={(e) => setCustomForm({ ...customForm, topicName: e.target.value })} /><datalist id="custom-topics">{customTopics.map((topic) => <option key={topic.id} value={topic.name} />)}</datalist></Field><Field label="Question title"><input className={fieldClass} required value={customForm.title} onChange={(e) => setCustomForm({ ...customForm, title: e.target.value })} /></Field><Field label="Practice date"><input className={fieldClass} type="date" required value={customForm.practiceDate} onChange={(e) => setCustomForm({ ...customForm, practiceDate: e.target.value })} /></Field><Field label="Platform"><input className={fieldClass} required placeholder="Book, LeetCode, course..." value={customForm.platform} onChange={(e) => setCustomForm({ ...customForm, platform: e.target.value })} /></Field><Field label="Problem number"><input className={fieldClass} placeholder="Chapter or number" value={customForm.problemNumber || ''} onChange={(e) => setCustomForm({ ...customForm, problemNumber: e.target.value })} /></Field><Field label="URL"><input className={fieldClass} type="url" value={customForm.url || ''} onChange={(e) => setCustomForm({ ...customForm, url: e.target.value })} /></Field><Field label="Notes" className="sm:col-span-2"><textarea className={fieldClass} rows={2} value={customForm.notes || ''} onChange={(e) => setCustomForm({ ...customForm, notes: e.target.value })} /></Field><div className="sm:col-span-2"><button className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-bold text-white">{customForm.id ? 'Update question' : 'Save custom question'}</button></div></form>}
      </div>
    </div>
  );
};
