"use client";

import { useEffect, useRef, useState } from "react";
import type { SimilarQuestion } from "@/lib/similar-questions";
import { QuestionForm } from "../question-form";
import { findSimilarQuestions } from "./actions";
import { Candidates } from "./candidates";
import { LinkForm } from "./link-form";

// S5. 질문 적기 화면(S2)에 "비슷한 예전 질문 고르기"를 더해요.
export function LinkableQuestionForm({ projectId }: { projectId: string }) {
  const [candidates, setCandidates] = useState<SimilarQuestion[] | null>();
  const [selected, setSelected] = useState<SimilarQuestion | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latestText = useRef("");

  useEffect(() => () => clearTimeout(timer.current), []);

  // 글자를 칠 때마다 찾지 않고, 잠깐 멈추면 한 번만 찾아요.
  function handleTextChange(value: string) {
    const text = value.trim();
    if (text === latestText.current) return;
    latestText.current = text;
    clearTimeout(timer.current);
    if (text.length < 2) {
      setCandidates(undefined);
      return;
    }
    timer.current = setTimeout(async () => {
      const found = await findSimilarQuestions(text).catch(() => null);
      // 기다리는 동안 글자가 바뀌었으면 늦게 온 결과는 버려요.
      if (latestText.current === text) setCandidates(found);
    }, 400);
  }

  return (
    <>
      {selected && (
        <LinkForm
          key={selected.id}
          projectId={projectId}
          question={selected}
          onCancel={() => setSelected(null)}
        />
      )}
      {/* 예전 질문을 골라도 적던 내용이 사라지지 않게, 지우지 않고 숨겨요. */}
      <div className={selected ? "hidden" : "flex flex-1 flex-col"}>
        <QuestionForm projectId={projectId} onTextChange={handleTextChange}>
          <Candidates questions={candidates} onSelect={setSelected} />
        </QuestionForm>
      </div>
    </>
  );
}
