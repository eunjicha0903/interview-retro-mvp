-- 예시 데이터 넣기 (화면 확인용)
-- 프로젝트 2개를 만들어요. 표 구조는 바꾸지 않아요.
--   A 에이전시 (예시): 1차 면접 질문 8개 (답변이 있는 질문 4개, 질문만 있는 질문 4개)
--   B 에이전시 (예시): 아무것도 없는 프로젝트
--
-- 쓰는 방법: Supabase의 SQL Editor에 붙여 넣고, 아래 '여기에_내_이메일'만
-- 서비스에 로그인하는 이메일로 바꿔서 실행해요.
-- 이메일은 Supabase 창에서만 바꿔요. 이 파일에 적어서 GitHub에 올리지 않아요.
--
-- 지우는 방법: 02_remove_examples.sql을 실행해요.
-- 중간에 실패하면 아무것도 들어가지 않아요.

do $$
declare
  v_email text := '여기에_내_이메일';
  v_user uuid;
  v_project_a constant uuid := 'e0000000-0000-4000-8000-00000000000a';
  v_project_b constant uuid := 'e0000000-0000-4000-8000-00000000000b';
begin
  select id into v_user from auth.users
  where lower(email) = lower(trim(v_email));
  if v_user is null then
    raise exception '이 이메일로 로그인한 사람을 찾지 못했어요. 이메일을 바꿔 넣었는지, 서비스에 로그인한 적이 있는지 확인해 주세요.';
  end if;

  if exists (select 1 from public.projects where id in (v_project_a, v_project_b)) then
    raise exception '예시 데이터가 이미 들어 있어요. 다시 넣으려면 02_remove_examples.sql을 먼저 실행해 주세요.';
  end if;

  insert into public.projects (id, user_id, name, created_at) values
    (v_project_a, v_user, 'A 에이전시 (예시)', now() - interval '1 hour'),
    (v_project_b, v_user, 'B 에이전시 (예시)', now());

  -- 목록은 최근순이라 8번이 맨 위, 1번이 맨 아래에 보여요.
  insert into public.questions
    (id, user_id, text, best_answer, category, created_at, updated_at)
  select
    ('e0000000-0000-4000-8000-00000000010' || q.no)::uuid,
    v_user, q.text, q.best_answer, q.category,
    now() - make_interval(mins => 50 - q.no),
    now() - make_interval(mins => 50 - q.no)
  from (values
    (1, '간단하게 자기소개를 해 주세요.', '인성',
      '문제를 작게 나눠서 끝까지 해결하는 지원자입니다. 학교 팀 프로젝트에서 일정 관리를 맡아, 할 일을 하루 단위로 나누고 매일 확인해서 마감 이틀 전에 끝냈습니다.'),
    (2, 'A 에이전시에 지원한 이유는 무엇인가요?', '회사·지원동기',
      '여러 분야의 고객을 만나며 빠르게 배울 수 있다고 생각했습니다. 짧은 기간에 문제를 파악하고 결과물로 보여 주는 일이 제가 팀 프로젝트에서 가장 즐거웠던 일과 닮았습니다.'),
    (3, '프로젝트에서 가장 어려웠던 점은 무엇이었나요?', '경험', null),
    (4, '협업하면서 의견이 달랐던 경험과, 그때 어떻게 해결했는지 구체적으로 말해 주세요.', '경험',
      E'상황: 첫 화면에 무엇을 먼저 보여 줄지 팀원과 의견이 달랐습니다.\n행동: 두 가지 안을 간단히 그려서 주변 사람 다섯 명에게 보여 주고 반응을 함께 정리했습니다.\n결과: 더 쉽게 이해한 안으로 정했고, 그 뒤로는 의견이 다를 때 먼저 확인해 보는 규칙을 만들었습니다.'),
    (5, '급한 일이 한꺼번에 여러 개 들어오면 어떤 순서로 처리하나요?', '직무', null),
    (6, '작업한 결과물 하나를 골라 과정을 설명해 주세요.', '직무',
      '결과보다 과정을 먼저 말합니다. 누구의 어떤 불편을 풀려고 했는지, 어떤 방법을 비교했는지, 무엇을 바꿨는지 순서로 1분 안에 설명합니다.'),
    (7, '본인의 단점은 무엇인가요?', '인성', null),
    (8, '마지막으로 하고 싶은 말이 있나요?', null, null)
  ) as q (no, text, category, best_answer);

  -- 질문 8개를 모두 A 에이전시 1차에서 받은 것으로 연결해요.
  insert into public.question_sources
    (user_id, question_id, project_id, round, round_note)
  select v_user, ('e0000000-0000-4000-8000-00000000010' || n)::uuid,
    v_project_a, 1, '실무 면접'
  from generate_series(1, 8) as n;
end;
$$;

-- 결과 확인: A 에이전시 8 / 4, B 에이전시 0 / 0 이 보이면 잘 들어갔어요.
select p.name as "프로젝트",
  count(q.id) as "질문 수",
  count(q.best_answer) as "답변이 있는 질문"
from public.projects p
left join public.question_sources s on s.project_id = p.id
left join public.questions q on q.id = s.question_id
where p.id in (
  'e0000000-0000-4000-8000-00000000000a',
  'e0000000-0000-4000-8000-00000000000b'
)
group by p.id, p.name
order by p.name;
