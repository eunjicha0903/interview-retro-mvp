-- S11. 질문 문장, 내가 한 답변, 카테고리, 받은 곳을 고친다
-- 새 표는 없어요. 고치기 권한, 받은 곳 빼기 권한, 빼기 함수를 더해요.
-- S10의 SQL을 먼저 적용한 뒤에 실행해요.

begin;

-- 1) 질문 문장과 카테고리도 고칠 수 있게 열어요. (내가 한 답변은 S5에서 열었어요)
-- 자기 질문만 고칠 수 있다는 규칙("자기 질문만 고치기")은 S5에서 만들었어요.
grant update (text, category) on public.questions to authenticated;

-- 2) 자기 받은 곳만 뺄 수 있어요.
grant delete on public.question_sources to authenticated;

create policy "자기 받은 곳만 빼기" on public.question_sources
  for delete to authenticated using ((select auth.uid()) = user_id);

-- 3) 빼기 함수: 질문마다 받은 곳이 최소 1개는 남게 해요.
-- 결과: removed = 뺐어요, last = 하나뿐이라 못 빼요, not_found = 없거나 남의 것이에요.
create function public.remove_question_source(p_source_id uuid)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_question_id uuid;
begin
  select question_id into v_question_id
  from public.question_sources where id = p_source_id;
  if not found then
    return 'not_found';
  end if;

  -- 두 화면에서 동시에 빼도 0개가 되지 않게, 질문을 잠그고 차례대로 처리해요.
  perform 1 from public.questions where id = v_question_id for update;

  if (select count(*) from public.question_sources
      where question_id = v_question_id) <= 1 then
    return 'last';
  end if;

  delete from public.question_sources where id = p_source_id;
  if not found then
    return 'not_found';
  end if;
  return 'removed';
end;
$$;

revoke execute on function public.remove_question_source(uuid) from public, anon;
grant execute on function public.remove_question_source(uuid) to authenticated;

commit;
