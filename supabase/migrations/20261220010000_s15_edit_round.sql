-- S15. 비워 둔 차수를 나중에 채운다
-- 자기 받은 곳의 "차수"와 "차수 메모"만 고칠 수 있게 열어요. 회사나 질문은 바꿀 수 없어요.
-- …20261220000000_s15_optional_round.sql을 먼저 적용한 뒤에 실행해요.

begin;

grant update (round, round_note) on public.question_sources to authenticated;

create policy "자기 받은 곳만 고치기" on public.question_sources
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

commit;
