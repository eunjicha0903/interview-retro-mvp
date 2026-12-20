-- S15. 차수를 몰라도 질문을 적는다
-- 받은 곳의 차수를 비워 둘 수 있게 바꿔요. 이미 저장한 내용과 권한(RLS)은 바뀌지 않아요.
-- S14의 SQL까지 적용한 뒤에 실행해요.

begin;

-- 1) 차수는 선택이에요 (D4). 적었다면 1 이상 숫자라는 규칙은 그대로예요.
alter table public.question_sources alter column round drop not null;

-- 2) 같은 질문을 같은 회사에 "차수 없음"으로 두 번 넣는 것도 막아요.
-- 원래 규칙은 빈 차수끼리를 서로 다른 것으로 봐서, 받은 횟수가 잘못 늘 수 있어요.
alter table public.question_sources
  drop constraint question_sources_question_id_project_id_round_key;
alter table public.question_sources
  add constraint question_sources_question_id_project_id_round_key
  unique nulls not distinct (question_id, project_id, round);

commit;
