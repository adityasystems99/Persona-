create table if not exists public.dsa_practice_logs (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  practice_date date not null,
  title text not null,
  platform text not null,
  problem_number text,
  url text,
  topic text not null,
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard')),
  status text not null check (status in ('Solved', 'Attempted', 'Needs Review', 'Skipped')),
  time_spent_minutes integer not null default 0 check (time_spent_minutes >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.custom_practice_topics (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, name)
);

create table if not exists public.custom_practice_questions (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  topic_id text not null references public.custom_practice_topics(id) on delete cascade,
  practice_date date not null,
  title text not null,
  platform text not null,
  problem_number text,
  url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_dsa_practice_logs_user_date on public.dsa_practice_logs(user_id, practice_date desc);
create index if not exists idx_dsa_practice_logs_user_topic on public.dsa_practice_logs(user_id, topic);
create index if not exists idx_custom_practice_topics_user on public.custom_practice_topics(user_id);
create index if not exists idx_custom_practice_questions_user_date on public.custom_practice_questions(user_id, practice_date desc);

alter table public.dsa_practice_logs enable row level security;
alter table public.custom_practice_topics enable row level security;
alter table public.custom_practice_questions enable row level security;

create policy "Users manage their own DSA practice logs" on public.dsa_practice_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own custom practice topics" on public.custom_practice_topics for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own custom practice questions" on public.custom_practice_questions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
