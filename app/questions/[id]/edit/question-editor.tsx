"use client";

import { useState, type ReactNode } from "react";
import { BackLink } from "@/components/back-link";
import { subButton } from "@/components/styles";
import { showToast } from "@/components/toast";
import type { QuestionDetail } from "@/lib/question-detail";
import { EditForm } from "./edit-form";
import { SourceEditor } from "./source-editor";

// S11. 질문 문장과 상세(children)에 "질문 고치기"를 더해요.
export function QuestionEditor({
  question,
  back,
  children,
}: {
  question: QuestionDetail;
  back?: { href: string; label: string }; // 없으면 처음으로 가요.
  children: ReactNode;
}) {
  const [editing, setEditing] = useState(false);

  return (
    <>
      {editing && (
        <EditForm
          question={question}
          onCancel={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            showToast("질문을 저장했어요");
          }}
        >
          <SourceEditor sources={question.sources} />
        </EditForm>
      )}
      {/* 적합한 답변을 적던 중이어도 사라지지 않게, 지우지 않고 숨겨요. */}
      <div className={editing ? "hidden" : "flex flex-1 flex-col gap-10"}>
        <div className="flex flex-col gap-5">
          <header className="flex items-center justify-between gap-3">
            <BackLink {...back} />
            <button
              type="button"
              onClick={() => setEditing(true)}
              className={subButton}
            >
              질문 고치기
            </button>
          </header>
          <div>
            <h1 className="text-xl font-bold break-words whitespace-pre-wrap">
              {question.text}
            </h1>
            {question.category && (
              <p className="mt-2 text-sm text-sub">{question.category}</p>
            )}
          </div>
        </div>
        {children}
      </div>
    </>
  );
}
