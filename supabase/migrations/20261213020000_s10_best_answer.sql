-- S10. 피드백을 반영해 적합한 답변을 한 번 고친다
-- 새 표는 없어요. "적합한 답변"을 고치는 권한만 더해요.
-- S5의 SQL을 먼저 적용한 뒤에 실행해요.
-- 자기 질문만 고칠 수 있다는 규칙("자기 질문만 고치기")은 S5에서 만들었어요.

grant update (best_answer, updated_at) on public.questions to authenticated;
