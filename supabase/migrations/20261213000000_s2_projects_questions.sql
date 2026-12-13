-- S2. 프로젝트를 만들고 면접 직후 새 질문을 적는다 (S3 카테고리 포함)
-- 표 3개(프로젝트, 질문, 받은 곳)와 권한, 저장 함수를 만들어요.
-- 중간에 실패하면 전부 취소되도록 begin ~ commit으로 묶었어요.

begin;

-- 1) 프로젝트: 지원한 회사 하나예요. 같은 이름은 한 번만 만들어요 (D10)
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (name ~ '\S'),
  created_at timestamptz not null default now(),
  unique (user_id, name),
  unique (id, user_id)
);

-- 2) 질문: 질문 문장만 필수예요. 답변과 카테고리는 나중에 채울 수 있어요 (D3, D5)
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  text text not null check (text ~ '\S'),
  best_answer text check (best_answer ~ '\S'),
  my_answer text,
  category text check (category in ('직무', '인성', '경험', '회사·지원동기', '기타')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create index questions_user_created_idx
  on public.questions (user_id, created_at desc);

-- 3) 받은 곳: 질문을 어느 프로젝트(회사) 몇 차에서 받았는지 가리켜요 (D2, D4, D10)
-- (id, user_id)를 함께 가리켜서, 남의 질문이나 프로젝트에는 연결할 수 없어요.
create table public.question_sources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question_id uuid not null,
  project_id uuid not null,
  round integer not null check (round >= 1),
  round_note text,
  created_at timestamptz not null default now(),
  foreign key (question_id, user_id) references public.questions (id, user_id) on delete cascade,
  foreign key (project_id, user_id) references public.projects (id, user_id),
  unique (question_id, project_id, round)
);

create index question_sources_project_idx
  on public.question_sources (project_id);

-- 4) 권한: 로그인한 사람이 자기 것만 보고 만들 수 있어요 (D1)
-- 고치기와 지우기는 그 기능을 만드는 슬라이스에서 열어요.
alter table public.projects enable row level security;
alter table public.questions enable row level security;
alter table public.question_sources enable row level security;

revoke all on public.projects, public.questions, public.question_sources
  from anon, authenticated;
grant select, insert on public.projects, public.questions, public.question_sources
  to authenticated;

create policy "자기 프로젝트만 보기" on public.projects
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "자기 프로젝트만 만들기" on public.projects
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "자기 질문만 보기" on public.questions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "자기 질문만 만들기" on public.questions
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "자기 받은 곳만 보기" on public.question_sources
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "자기 받은 곳만 만들기" on public.question_sources
  for insert to authenticated with check ((select auth.uid()) = user_id);

-- 5) 저장 함수: 질문과 받은 곳을 한 번에 저장해요.
-- 하나라도 실패하면 아무것도 저장되지 않아요.
-- security invoker라서 위 권한이 이 함수 안에서도 그대로 지켜져요.
create function public.create_question(
  p_project_id uuid,
  p_text text,
  p_best_answer text,
  p_my_answer text,
  p_category text,
  p_round integer,
  p_round_note text
) returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_question_id uuid;
begin
  insert into public.questions (text, best_answer, my_answer, category)
  values (p_text, p_best_answer, p_my_answer, p_category)
  returning id into v_question_id;

  insert into public.question_sources (question_id, project_id, round, round_note)
  values (v_question_id, p_project_id, p_round, p_round_note);

  return v_question_id;
end;
$$;

revoke execute on function public.create_question(uuid, text, text, text, text, integer, text)
  from public, anon;
grant execute on function public.create_question(uuid, text, text, text, text, integer, text)
  to authenticated;

commit;
