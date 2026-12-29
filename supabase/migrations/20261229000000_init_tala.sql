-- ============================================================================
-- TALA — Migrasi Awal Supabase (PostgreSQL + RLS + RPC)
-- ============================================================================
-- Cara menjalankan:
-- 1. Buka Supabase Dashboard -> SQL Editor -> New Query
-- 2. Tempel seluruh isi file ini, lalu klik Run.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Tabel Profil Guru (terhubung ke auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.teacher_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  email text not null,
  created_at timestamptz not null default now()
);

-- Otomatis buat profil guru saat user baru mendaftar lewat Supabase Auth
create or replace function public.handle_new_teacher_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.teacher_profiles (id, display_name, email)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'), ''), split_part(new.email, '@', 1)),
    coalesce(new.email, '')
  )
  on conflict (id) do update
    set display_name = excluded.display_name,
        email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_tala on auth.users;
create trigger on_auth_user_created_tala
  after insert on auth.users
  for each row execute function public.handle_new_teacher_user();

-- ----------------------------------------------------------------------------
-- 2. Tabel Kelas, Penugasan Cerita, dan Siswa (Tanpa Login)
-- ----------------------------------------------------------------------------
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.teacher_profiles (id) on delete cascade,
  name text not null check (char_length(trim(name)) >= 3),
  join_code text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  case_id text not null,
  assigned_by uuid not null references public.teacher_profiles (id) on delete cascade,
  start_at timestamptz default now(),
  due_at timestamptz,
  status text not null default 'active' check (status in ('active', 'closed')),
  created_at timestamptz not null default now(),
  unique (class_id, case_id)
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) >= 2),
  session_token uuid not null default gen_random_uuid(),
  joined_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. Tabel Permainan (Attempts) dan Jawaban (Answers)
-- ----------------------------------------------------------------------------
create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid references public.assignments (id) on delete set null,
  case_id text not null,
  student_id uuid not null references public.students (id) on delete cascade,
  attempt_number integer not null check (attempt_number >= 1),
  status text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  flags jsonb not null default '{}'::jsonb,
  current_scene_id text not null,
  ending_id text,
  reflection jsonb,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists idx_attempts_student_case on public.attempts (student_id, case_id);
create index if not exists idx_attempts_case_status on public.attempts (case_id, status);

create table if not exists public.answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  scene_id text not null,
  choice_id text not null,
  reason text not null check (char_length(trim(reason)) >= 20),
  created_at timestamptz not null default now(),
  unique (attempt_id, scene_id)
);

-- ----------------------------------------------------------------------------
-- 4. Row Level Security (RLS)
-- ----------------------------------------------------------------------------
alter table public.teacher_profiles enable row level security;
alter table public.classes enable row level security;
alter table public.assignments enable row level security;
alter table public.students enable row level security;
alter table public.attempts enable row level security;
alter table public.answers enable row level security;

-- Guru hanya bisa melihat & mengubah profil miliknya
create policy "teacher_profiles_self_select" on public.teacher_profiles
  for select to authenticated
  using (id = auth.uid());

create policy "teacher_profiles_self_upsert" on public.teacher_profiles
  for all to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Guru hanya bisa mengelola kelas miliknya
create policy "classes_owner_all" on public.classes
  for all to authenticated
  using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid());

-- Guru hanya bisa mengelola penugasan di kelas miliknya
create policy "assignments_teacher_all" on public.assignments
  for all to authenticated
  using (
    exists (
      select 1 from public.classes c
      where c.id = assignments.class_id and c.teacher_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.classes c
      where c.id = assignments.class_id and c.teacher_id = auth.uid()
    )
  );

-- Guru bisa melihat daftar siswa, permainan, dan jawaban di kelas miliknya
create policy "students_teacher_select" on public.students
  for select to authenticated
  using (
    exists (
      select 1 from public.classes c
      where c.id = students.class_id and c.teacher_id = auth.uid()
    )
  );

create policy "attempts_teacher_select" on public.attempts
  for select to authenticated
  using (
    exists (
      select 1 from public.students s
      join public.classes c on c.id = s.class_id
      where s.id = attempts.student_id and c.teacher_id = auth.uid()
    )
  );

create policy "answers_teacher_select" on public.answers
  for select to authenticated
  using (
    exists (
      select 1 from public.attempts a
      join public.students s on s.id = a.student_id
      join public.classes c on c.id = s.class_id
      where a.id = answers.attempt_id and c.teacher_id = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- 5. Fungsi RPC untuk Siswa (Tanpa Login, diamankan dengan session_token)
-- ----------------------------------------------------------------------------

-- Bergabung ke kelas memakai Kode Kelas + Nama Panggilan
create or replace function public.join_class_by_code(
  p_join_code text,
  p_display_name text
)
returns table (
  student_id uuid,
  display_name text,
  class_id uuid,
  class_name text,
  join_code text,
  session_token uuid
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_class public.classes%rowtype;
  v_student public.students%rowtype;
  v_clean_name text := trim(coalesce(p_display_name, ''));
  v_clean_code text := upper(trim(coalesce(p_join_code, '')));
begin
  if char_length(v_clean_code) < 3 then
    raise exception 'Masukkan kode kelas yang valid.';
  end if;
  if char_length(v_clean_name) < 2 then
    raise exception 'Nama panggilan minimal 2 karakter.';
  end if;

  select * into v_class
  from public.classes c
  where upper(c.join_code) = v_clean_code
  limit 1;

  if not found then
    raise exception 'Kode kelas tidak ditemukan. Periksa kembali kode dari gurumu.';
  end if;

  insert into public.students (class_id, display_name)
  values (v_class.id, v_clean_name)
  returning * into v_student;

  return query
  select
    v_student.id,
    v_student.display_name,
    v_class.id,
    v_class.name,
    v_class.join_code,
    v_student.session_token;
end;
$$;

-- Daftar cerita aktif untuk kelas siswa
create or replace function public.list_student_class_cases(
  p_student_id uuid,
  p_session_token uuid
)
returns table (
  id uuid,
  class_id uuid,
  case_id text,
  assigned_by uuid,
  start_at timestamptz,
  due_at timestamptz,
  status text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_class_id uuid;
begin
  select s.class_id into v_class_id
  from public.students s
  where s.id = p_student_id and s.session_token = p_session_token;

  if not found then
    raise exception 'Sesi siswa tidak valid.';
  end if;

  return query
  select a.id, a.class_id, a.case_id, a.assigned_by, a.start_at, a.due_at, a.status, a.created_at
  from public.assignments a
  where a.class_id = v_class_id and a.status = 'active'
  order by a.created_at asc;
end;
$$;

-- Mengambil semua attempt milik siswa
create or replace function public.list_student_attempts(
  p_student_id uuid,
  p_session_token uuid,
  p_case_id text default null
)
returns setof public.attempts
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.students s
    where s.id = p_student_id and s.session_token = p_session_token
  ) then
    raise exception 'Sesi siswa tidak valid.';
  end if;

  return query
  select a.*
  from public.attempts a
  where a.student_id = p_student_id
    and (p_case_id is null or a.case_id = p_case_id)
  order by a.attempt_number desc;
end;
$$;

-- Mengambil jawaban pada satu attempt milik siswa
create or replace function public.list_student_answers(
  p_student_id uuid,
  p_session_token uuid,
  p_attempt_id uuid
)
returns setof public.answers
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.attempts a
    join public.students s on s.id = a.student_id
    where a.id = p_attempt_id and s.id = p_student_id and s.session_token = p_session_token
  ) then
    raise exception 'Permainan tidak ditemukan.';
  end if;

  return query
  select ans.*
  from public.answers ans
  where ans.attempt_id = p_attempt_id
  order by ans.created_at asc;
end;
$$;

-- Memulai permainan baru (idempoten bila masih ada permainan aktif)
create or replace function public.start_student_attempt(
  p_student_id uuid,
  p_session_token uuid,
  p_case_id text,
  p_start_scene_id text,
  p_assignment_id uuid default null
)
returns public.attempts
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing public.attempts%rowtype;
  v_created public.attempts%rowtype;
  v_next_num integer;
  v_class_id uuid;
  v_resolved_assignment uuid := p_assignment_id;
begin
  select s.class_id into v_class_id
  from public.students s
  where s.id = p_student_id and s.session_token = p_session_token;

  if not found then
    raise exception 'Sesi siswa tidak valid.';
  end if;

  select * into v_existing
  from public.attempts a
  where a.student_id = p_student_id and a.case_id = p_case_id and a.status = 'in_progress'
  order by a.attempt_number desc
  limit 1;

  if found then
    return v_existing;
  end if;

  if v_resolved_assignment is null then
    select asg.id into v_resolved_assignment
    from public.assignments asg
    where asg.class_id = v_class_id and asg.case_id = p_case_id and asg.status = 'active'
    limit 1;
  end if;

  select coalesce(max(a.attempt_number), 0) + 1 into v_next_num
  from public.attempts a
  where a.student_id = p_student_id and a.case_id = p_case_id;

  insert into public.attempts (
    assignment_id, case_id, student_id, attempt_number, status, flags, current_scene_id
  )
  values (
    v_resolved_assignment, p_case_id, p_student_id, v_next_num, 'in_progress', '{}'::jsonb, p_start_scene_id
  )
  returning * into v_created;

  return v_created;
end;
$$;

-- Mengirim satu pilihan & memperbarui status attempt
create or replace function public.submit_student_answer(
  p_student_id uuid,
  p_session_token uuid,
  p_attempt_id uuid,
  p_scene_id text,
  p_choice_id text,
  p_reason text,
  p_next_scene_id text,
  p_next_kind text,
  p_next_flags jsonb
)
returns table (
  attempt_row jsonb,
  answer_row jsonb
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_attempt public.attempts%rowtype;
  v_answer public.answers%rowtype;
  v_now timestamptz := now();
begin
  select a.* into v_attempt
  from public.attempts a
  join public.students s on s.id = a.student_id
  where a.id = p_attempt_id and s.id = p_student_id and s.session_token = p_session_token
  for update;

  if not found then
    raise exception 'Permainan tidak ditemukan.';
  end if;
  if v_attempt.status = 'completed' then
    raise exception 'Permainan ini sudah selesai.';
  end if;
  if v_attempt.current_scene_id <> p_scene_id then
    raise exception 'Adegan tidak sesuai dengan posisi cerita.';
  end if;

  insert into public.answers (attempt_id, scene_id, choice_id, reason)
  values (p_attempt_id, p_scene_id, p_choice_id, trim(p_reason))
  returning * into v_answer;

  if p_next_kind = 'ending' then
    update public.attempts
    set status = 'completed',
        flags = coalesce(p_next_flags, '{}'::jsonb),
        ending_id = p_next_scene_id,
        completed_at = v_now
    where id = p_attempt_id
    returning * into v_attempt;
  else
    update public.attempts
    set flags = coalesce(p_next_flags, '{}'::jsonb),
        current_scene_id = p_next_scene_id
    where id = p_attempt_id
    returning * into v_attempt;
  end if;

  return query select to_jsonb(v_attempt), to_jsonb(v_answer);
end;
$$;

-- Menyimpan refleksi akhir siswa
create or replace function public.save_student_reflection(
  p_student_id uuid,
  p_session_token uuid,
  p_attempt_id uuid,
  p_reflection jsonb
)
returns public.attempts
language plpgsql
security definer
set search_path = public
as $$
declare
  v_attempt public.attempts%rowtype;
begin
  update public.attempts a
  set reflection = p_reflection
  from public.students s
  where a.id = p_attempt_id
    and s.id = a.student_id
    and s.id = p_student_id
    and s.session_token = p_session_token
    and a.status = 'completed'
  returning a.* into v_attempt;

  if not found then
    raise exception 'Refleksi hanya bisa disimpan setelah cerita selesai.';
  end if;

  return v_attempt;
end;
$$;

-- Izinkan anon & authenticated memanggil RPC siswa
grant execute on function public.join_class_by_code(text, text) to anon, authenticated;
grant execute on function public.list_student_class_cases(uuid, uuid) to anon, authenticated;
grant execute on function public.list_student_attempts(uuid, uuid, text) to anon, authenticated;
grant execute on function public.list_student_answers(uuid, uuid, uuid) to anon, authenticated;
grant execute on function public.start_student_attempt(uuid, uuid, text, text, uuid) to anon, authenticated;
grant execute on function public.submit_student_answer(uuid, uuid, uuid, text, text, text, text, text, jsonb) to anon, authenticated;
grant execute on function public.save_student_reflection(uuid, uuid, uuid, jsonb) to anon, authenticated;
