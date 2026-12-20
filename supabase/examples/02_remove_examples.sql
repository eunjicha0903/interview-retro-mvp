-- 예시 데이터 한 번에 지우기
-- 01_add_examples.sql로 넣은 것만 정해진 번호(id)로 찾아 지워요. 고칠 곳은 없어요.
--
-- 함께 지워지는 것
--   예시 프로젝트 2개와 예시 질문 8개 (답변을 고쳤거나 다른 프로젝트에 연결했어도 지워요)
--   예시 프로젝트 안에서만 쓴 질문 (화면을 시험하며 직접 적은 질문)
-- 남는 것
--   내 프로젝트와 내 질문. 예시 프로젝트에 연결했던 내 질문은 연결만 빠져요.
--
-- 지우면 되돌릴 수 없어요. 중간에 실패하면 아무것도 지워지지 않아요.

do $$
declare
  v_projects constant uuid[] := array[
    'e0000000-0000-4000-8000-00000000000a',
    'e0000000-0000-4000-8000-00000000000b'
  ]::uuid[];
begin
  -- 1) 예시 질문과, 예시 프로젝트 안에서만 쓴 질문을 지워요. 받은 곳도 함께 지워져요.
  delete from public.questions q
  where q.id in (
      select ('e0000000-0000-4000-8000-00000000010' || n)::uuid
      from generate_series(1, 8) as n
    )
    or (
      exists (select 1 from public.question_sources s
        where s.question_id = q.id and s.project_id = any (v_projects))
      and not exists (select 1 from public.question_sources s
        where s.question_id = q.id and s.project_id <> all (v_projects))
    );

  -- 2) 남은 내 질문에서 예시 프로젝트 연결만 빼요.
  delete from public.question_sources where project_id = any (v_projects);

  -- 3) 예시 프로젝트를 지워요.
  delete from public.projects where id = any (v_projects);
end;
$$;

-- 결과 확인: 0이 보이면 모두 지워졌어요.
select count(*) as "남은 예시 프로젝트"
from public.projects
where id in (
  'e0000000-0000-4000-8000-00000000000a',
  'e0000000-0000-4000-8000-00000000000b'
);
