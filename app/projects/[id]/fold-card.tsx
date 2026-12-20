"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CategoryBadge } from "@/components/category-badge";
import { Icon } from "@/components/icon";
import { card, focusRing } from "@/components/styles";
import type { QuestionListItem } from "@/lib/questions";
import { toRounds } from "@/lib/source-label";

// 답변은 두 줄까지만 보이고, 더 길 때만 펼치기 버튼이 나와요. 질문을 누르면 질문 상세로 가요.
export function FoldCard({
  question,
  projectId,
}: {
  question: QuestionListItem;
  projectId: string;
}) {
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  const answer = useRef<HTMLParagraphElement>(null);
  const rounds = toRounds(question.sources);

  useEffect(() => {
    const element = answer.current;
    if (!element || open) return;
    const observer = new ResizeObserver(() =>
      setLong(element.scrollHeight > element.clientHeight),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [open]);

  return (
    <article className={card}>
      <Link
        // 질문 상세에서 뒤로 가면 이 프로젝트로 돌아오게 알려 줘요.
        href={`/questions/${question.id}?project=${projectId}`}
        className={`block min-h-11 rounded-control ${focusRing}`}
      >
        <span className="block font-semibold break-words whitespace-pre-wrap">
          {question.text}
        </span>
        {rounds && (
          <span className="mt-2 block text-sm text-sub">{rounds}</span>
        )}
      </Link>
      {question.bestAnswer && (
        <p
          ref={answer}
          className={`mt-3 text-sm break-words whitespace-pre-wrap ${open ? "" : "line-clamp-2"}`}
        >
          {question.bestAnswer}
        </p>
      )}
      {(question.category || long) && (
        <div className="mt-3 flex items-center justify-between gap-3">
          <span>
            <CategoryBadge category={question.category} />
          </span>
          {long && (
            <button
              type="button"
              aria-expanded={open}
              aria-label={`${question.text} 답변 ${open ? "접기" : "펼치기"}`}
              onClick={() => setOpen(!open)}
              className={`flex min-h-11 items-center gap-2 rounded-control bg-background px-3 text-sm ${focusRing}`}
            >
              {open ? "접기" : "펼치기"}
              <Icon name={open ? "up" : "down"} />
            </button>
          )}
        </div>
      )}
    </article>
  );
}
