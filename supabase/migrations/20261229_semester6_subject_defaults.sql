create or replace function public.seed_semester_6_subjects(target_user_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  semester_id text := target_user_id::text || '_sem_6';
begin
  insert into public.academic_semesters (id, user_id, semester_number, title, is_active)
  values (semester_id, target_user_id, 6, 'Semester 6 — Academic Sprint', true)
  on conflict (id) do nothing;

  insert into public.academic_subjects (id, user_id, semester_id, code, name, credits, description, color, target_score, order_index)
  select target_user_id::text || '_' || seed.id, target_user_id, semester_id, seed.code, seed.name,
         seed.credits, seed.description, seed.color, 85, seed.order_index
  from (values
    ('sub-ai', 'AI', 'AI', 4, 'Artificial intelligence foundations and applied intelligent systems.', '#8b5cf6', 0),
    ('sub-ml', 'ML', 'ML', 4, 'Machine learning methods, evaluation, and practical model building.', '#06b6d4', 1),
    ('sub-cloud', 'CLOUD', 'Cloud Computing', 3, 'Cloud infrastructure, distributed services, deployment, and operations.', '#10b981', 2),
    ('sub-uhv', 'UHV', 'UHV', 3, 'Universal Human Values and ethical professional practice.', '#f59e0b', 3),
    ('sub-waste', 'WM', 'Waste Management', 4, 'Waste reduction, handling, treatment, recycling, and sustainability.', '#ec4899', 4),
    ('sub-adl', 'ADL', 'ADL Tasks', 4, 'Applied development and learning tasks for the current academic sprint.', '#3b82f6', 5)
  ) as seed(id, code, name, credits, description, color, order_index)
  where not exists (
    select 1 from public.academic_subjects existing
    where existing.user_id = target_user_id and lower(existing.name) = lower(seed.name)
  );
end;
$$;

do $$
declare user_record record;
begin
  for user_record in select id from auth.users loop
    perform public.seed_semester_6_subjects(user_record.id);
  end loop;
end;
$$;
