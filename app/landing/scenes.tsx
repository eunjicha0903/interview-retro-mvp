"use client";

import type { ReactNode } from "react";
import { CategoryBadge } from "@/components/category-badge";
import { Count } from "@/components/count";
import { FieldLabel } from "@/components/field";
import { Icon } from "@/components/icon";
import { card, field, mainButton, subButton } from "@/components/styles";
import { MockToast, Phone, Screen, Tap } from "./phone";

// 실제 화면과 같은 부품으로 그린 그림이에요. 실제 회사나 사람 이름은 넣지 않아요.
const HARDEST = "프로젝트에서 가장 어려웠던 점은 무엇인가요?";
const REASON = "우리 회사에 지원한 이유는 무엇인가요?";
const REASON_ANSWER = "제가 해 온 일과 잘 이어져서 지원했어요.";
const ANSWER = "일정이 밀렸을 때 할 일을 다시 나눴어요.";
const BETTER = "일정이 밀렸을 때 할 일을 다시 나눠, 이틀 먼저 끝냈어요.";

// 기능 1. 질문 적기 → 저장 → 목록에 보임
const WRITE_TIMES = [900, 400, 600, 1000, 400, 2200];

export function WriteScene() {
  return (
    <Phone times={WRITE_TIMES} still={5}>
      {(step) => {
        const saved = step === 5;
        return (
          <>
            <Screen show>
              <Header
                title="A회사"
                sub={<Count label="질문" value={saved ? 2 : 1} />}
              >
                <Button>
                  질문 적기
                  <Tap on={step === 1} />
                </Button>
              </Header>
              <div className="flex flex-col gap-3">
                <p className="font-bold">답변이 있는 질문</p>
                {saved && (
                  <QuestionCard text={HARDEST} sub="1차" answer={ANSWER} />
                )}
                <QuestionCard
                  text={REASON}
                  sub="1차"
                  answer={REASON_ANSWER}
                  category="회사·지원동기"
                />
              </div>
            </Screen>
            <Screen show={step >= 2 && step <= 4}>
              <Header title="질문 적기" sub="A회사" />
              <div className={`${card} flex flex-col gap-5`}>
                <MockField
                  label="질문"
                  required
                  filled={step >= 3 && step <= 4}
                >
                  {HARDEST}
                </MockField>
                <MockField label="적합한 답변" filled={step >= 3 && step <= 4}>
                  {ANSWER}
                </MockField>
              </div>
              <BottomButton>
                저장
                <Tap on={step === 4} />
              </BottomButton>
            </Screen>
            <MockToast show={saved} text="질문을 저장했어요" />
          </>
        );
      }}
    </Phone>
  );
}

// 기능 2. 검색 → 결과 → 예전 답변
const SEARCH_TIMES = [800, 400, 900, 900, 400, 1900];

export function SearchScene() {
  return (
    <Phone times={SEARCH_TIMES} still={5}>
      {(step) => {
        const found = step >= 3;
        return (
          <>
            <Screen show>
              <p className="flex min-h-11 items-center text-xl font-bold">
                면접 회고 질문 찾기
              </p>
              <div className="relative flex min-h-13 items-center gap-3 rounded-control bg-card px-5">
                <Icon name="search" />
                {step >= 2 ? (
                  "프로젝트 어려웠"
                ) : (
                  <span className="text-sub">기억나는 단어로 찾기</span>
                )}
                <Tap on={step === 1} />
              </div>
              <div className="relative mt-5 flex-1">
                <Layer show={!found}>
                  <p className="font-bold">모든 질문</p>
                  <QuestionCard
                    text={REASON}
                    sub="A회사 · 1차"
                    category="회사·지원동기"
                  />
                  <QuestionCard
                    text="본인의 단점은 무엇인가요?"
                    sub="B회사 · 1차"
                    category="인성"
                  />
                </Layer>
                <Layer show={found}>
                  <p className="font-bold">‘프로젝트 어려웠’ 찾은 결과</p>
                  <div className="relative">
                    <QuestionCard
                      text={HARDEST}
                      sub="2회 · A회사 1차, B회사 2차"
                      answer={ANSWER}
                    />
                    <Tap on={step === 4} />
                  </div>
                </Layer>
              </div>
            </Screen>
            <Screen show={step === 5}>
              <Detail answer={ANSWER} />
            </Screen>
          </>
        );
      }}
    </Phone>
  );
}

// 기능 3. 답변 고치기 → 저장 → 다른 회사에서도 고친 답변
const EDIT_TIMES = [800, 400, 1000, 400, 1400, 1600];

export function EditScene() {
  return (
    <Phone times={EDIT_TIMES} still={5}>
      {(step) => {
        const editing = step === 2 || step === 3;
        return (
          <>
            <Screen show>
              <Detail answer={step >= 2 ? BETTER : ANSWER} editing={editing} />
              <BottomButton>
                {editing ? "저장" : "답변 고치기"}
                <Tap on={step === 1 || step === 3} />
              </BottomButton>
            </Screen>
            <Screen show={step === 5}>
              <Header title="B회사" sub={<Count label="질문" value={1} />} />
              <QuestionCard
                text={HARDEST}
                sub="2차"
                answer={BETTER}
                category="경험"
              />
            </Screen>
            <MockToast
              aboveBar
              show={step >= 4}
              text="저장했어요. 이 질문이 들어간 모든 곳에 반영됐어요"
            />
          </>
        );
      }}
    </Phone>
  );
}

function Header({
  title,
  sub,
  children,
}: {
  title: string;
  sub: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-h-13 items-center gap-3">
      <Icon name="back" />
      <div className="flex-1">
        <p className="text-xl font-bold">{title}</p>
        <p className="text-sm text-sub">{sub}</p>
      </div>
      {children}
    </div>
  );
}

function Button({ children }: { children: ReactNode }) {
  return <span className={`${mainButton} relative`}>{children}</span>;
}

function BottomButton({ children }: { children: ReactNode }) {
  return (
    <span className={`${mainButton} absolute inset-x-5 bottom-5`}>
      {children}
    </span>
  );
}

function Layer({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <div
      className={`absolute inset-x-0 top-0 flex flex-col gap-3 transition duration-300 ${
        show ? "opacity-100" : "opacity-0"
      }`}
    >
      {children}
    </div>
  );
}

function QuestionCard({
  text,
  sub,
  answer,
  category = null,
}: {
  text: string;
  sub: string;
  answer?: string;
  category?: string | null;
}) {
  return (
    <div className={card}>
      <p className="font-semibold">{text}</p>
      <p className="mt-2 text-sm text-sub">{sub}</p>
      {answer && <p className="mt-3 text-sm">{answer}</p>}
      {category && (
        <p className="mt-3">
          <CategoryBadge category={category} />
        </p>
      )}
    </div>
  );
}

function MockField({
  label,
  required,
  filled,
  children,
}: {
  label: string;
  required?: boolean;
  filled: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel required={required}>{label}</FieldLabel>
      <div className={field}>
        <span
          className={`transition duration-300 ${filled ? "opacity-100" : "opacity-0"}`}
        >
          {children}
        </span>
      </div>
    </div>
  );
}

function Detail({
  answer,
  editing = false,
}: {
  answer: string;
  editing?: boolean;
}) {
  return (
    <>
      <div className="flex items-center justify-between">
        <Icon name="back" />
        <span className={subButton}>질문 고치기</span>
      </div>
      <div>
        <p className="text-xl font-bold">{HARDEST}</p>
        <p className="mt-2 text-sm text-sub">경험</p>
      </div>
      <div className="flex flex-col gap-3">
        <p className="font-bold">적합한 답변</p>
        <div className={card}>
          <div
            className={`rounded-control transition-all duration-300 ${
              editing
                ? "bg-background px-5 py-3 outline-2 outline-foreground"
                : "outline-0"
            }`}
          >
            {answer}
          </div>
        </div>
      </div>
    </>
  );
}
