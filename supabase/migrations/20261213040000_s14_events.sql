-- S14. 핵심 행동이 기록된다
-- 누가, 언제, 무엇을 했는지만 남겨요. 검색어와 회고 내용은 남기지 않아요 (D9).

begin;

create table public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type text not null
    check (type in ('질문 저장', '검색함', '결과 열기', '적합한 답변 고침')),
  created_at timestamptz not null default now()
);

create index events_user_created_idx on public.events (user_id, created_at);

-- 권한: 로그인한 사람은 자기 기록을 남기기만 해요. 보기, 고치기, 지우기는 못 해요.
-- type만 적을 수 있어서, 누가(user_id)와 언제(created_at)는 DB가 정해요.
alter table public.events enable row level security;

revoke all on public.events from anon, authenticated;
grant insert (type) on public.events to authenticated;

create policy "자기 기록만 남기기" on public.events
  for insert to authenticated with check ((select auth.uid()) = user_id);

commit;
