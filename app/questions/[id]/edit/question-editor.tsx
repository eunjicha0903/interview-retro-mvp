"use client";

import { useLayoutEffect, useState, type ReactNode } from "react";
import type { QuestionDetail } from "@/lib/question-detail";
import { EditForm } from "./edit-form";
import { SourceEditor } from "./source-editor";

// S11. 질문 상세(children)에 "질문 고치기"를 더해요.
export function QuestionEditor({
  question,
  children,
}: {
  question: QuestionDetail;
  children: ReactNode;
}) {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  // 다른 화면에 다녀오면 "저장했어요"가 남아 있지 않게 지워요.
  useLayoutEffect(() => () => setSaved(false), []);

  return (
    <>
      {editing && (
        <div className="my-4 flex flex-col gap-6">
          <EditForm
            question={question}
            onCancel={() => setEditing(false)}
            onSaved={() => {
              setEditing(false);
              setSaved(true);
            }}
          />
          <SourceEditor sources={question.sources} />
        </div>
      )}
      {/* 적합한 답변을 적던 중이어도 사라지지 않게, 지우지 않고 숨겨요. */}
      <div className={editing ? "hidden" : undefined}>
        <div className="mt-4 flex items-center justify-end gap-3">
          {saved && (
            <p className="text-sm" role="status">
              질문을 저장했어요.
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              setSaved(false);
              setEditing(true);
            }}
            className="rounded border px-3 py-1 text-sm"
          >
            질문 고치기
          </button>
        </div>
        {children}
      </div>
    </>
  );
}
