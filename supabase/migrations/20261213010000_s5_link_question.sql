-- S5. 다른 면접에서 받은 같은 질문을 기존 질문에 연결한다
-- 새 표는 없어요. 권한 하나와 함수 두 개를 더해요.
-- S2, S3의 SQL을 먼저 적용한 뒤에 실행해요.

begin;

-- 1) 권한: 자기 질문의 "내가 한 답변"만 고칠 수 있게 열어요.
-- 질문 문장, 적합한 답변, 카테고리 고치기는 그 기능을 만드는 슬라이스에서 열어요.
grant update (my_answer, updated_at) on public.questions to authenticated;

create policy "자기 질문만 고치기" on public.questions
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 2) 찾기 함수: 입력한 말을 띄어쓰기로 나눠, 그 단어가 들어간 내 질문을 찾아요 (D6)
-- 순서: 맞은 단어가 많은 순 → 최근에 고친 순
create function public.search_questions(p_query text, p_limit integer)
returns table (
  id uuid,
  text text,
  best_answer text,
  my_answer text,
  source_count bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  with words as (
    select distinct w as word
    from pg_catalog.regexp_split_to_table(pg_catalog.lower(p_query), '\s+') as w
    where w <> ''
  ),
  matched as (
    select q.id, count(*) as word_count
    from public.questions q
    join words on pg_catalog.strpos(
      pg_catalog.lower(pg_catalog.concat_ws(E'\n', q.text, q.best_answer, q.my_answer)),
      words.word
    ) > 0
    group by q.id
  )
  select q.id, q.text, q.best_answer, q.my_answer,
    (select count(*) from public.question_sources s where s.question_id = q.id)
  from matched
  join public.questions q on q.id = matched.id
  order by matched.word_count desc, q.updated_at desc
  limit p_limit;
$$;

-- 3) 연결 함수: 받은 곳을 더하고, 새로 적은 "내가 한 답변"이 있으면 덮어써요 (D2, D3)
-- 하나라도 실패하면 아무것도 바뀌지 않아요.
create function public.link_question(
  p_question_id uuid,
  p_project_id uuid,
  p_round integer,
  p_round_note text,
  p_my_answer text
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.question_sources (question_id, project_id, round, round_note)
  values (p_question_id, p_project_id, p_round, p_round_note);

  update public.questions
  set my_answer = p_my_answer, updated_at = pg_catalog.now()
  where id = p_question_id
    and p_my_answer is not null
    and my_answer is distinct from p_my_answer;
end;
$$;

revoke execute on function public.search_questions(text, integer) from public, anon;
revoke execute on function public.link_question(uuid, uuid, integer, text, text) from public, anon;
grant execute on function public.search_questions(text, integer) to authenticated;
grant execute on function public.link_question(uuid, uuid, integer, text, text) to authenticated;

commit;
