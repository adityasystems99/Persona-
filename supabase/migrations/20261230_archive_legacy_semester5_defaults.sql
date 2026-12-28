-- Keep the old seeded semester and its related study data, but remove only
-- the six known default subjects from the active Semester 6 subject list.
update public.academic_subjects as subject
set is_archived = true,
    updated_at = now()
where subject.semester_id = subject.user_id::text || '_sem_5'
  and subject.id in (
    subject.user_id::text || '_sub_daa',
    subject.user_id::text || '_sub_cn',
    subject.user_id::text || '_sub_se',
    subject.user_id::text || '_sub_ee',
    subject.user_id::text || '_sub_dos',
    subject.user_id::text || '_sub_dmdw'
  )
  and not subject.is_archived;

update public.academic_semesters as semester
set is_active = false,
    updated_at = now()
where semester.semester_number = 5
  and semester.id = semester.user_id::text || '_sem_5'
  and semester.is_active;

update public.academic_semesters as semester
set is_active = true,
    updated_at = now()
where semester.semester_number = 6
  and semester.id = semester.user_id::text || '_sem_6'
  and not semester.is_active;

update public.academic_settings as settings
set semester_id = user_record.id::text || '_sem_6',
    updated_at = now()
from auth.users as user_record
where settings.user_id = user_record.id
  and settings.semester_id = user_record.id::text || '_sem_5';
