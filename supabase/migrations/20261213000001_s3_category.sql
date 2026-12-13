-- S3. 질문을 적을 때 카테고리를 고른다
-- 질문에 카테고리 칸을 더하고, 저장 함수가 카테고리도 받게 바꿔요.
-- S2의 SQL을 먼저 적용한 뒤에 실행해요.
--
-- 참고: 2026-12-13에 진짜 Supabase에는 S2와 S3을 합친 SQL로 한 번에 적용했어요.
-- 그 DB에는 이 파일을 다시 실행하지 않아요. 새 DB를 만들 때만 순서대로 실행해요.

begin;

-- 1) 카테고리: 정해진 5개 중 하나이거나 비어 있어요 (D5)
alter table public.questions
  add column category text
  check (category in ('직무', '인성', '경험', '회사·지원동기', '기타'));

-- 2) 저장 함수를 카테고리를 받는 것으로 바꿔요.
drop function public.create_question(uuid, text, text, text, integer, text);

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
