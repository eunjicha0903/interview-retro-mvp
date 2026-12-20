"use client";

import { useState } from "react";
import { Field, FieldError, FieldLabel } from "@/components/field";
import { chip, chipSelected, field } from "@/components/styles";

const QUICK = ["1", "2", "3"];
const CUSTOM = "custom";

// S15. 차수를 눌러서 고르는 칸이에요. 선택이라 다시 누르면 풀려요.
// 숫자 전용 칸(type="number")은 잘못 적은 글자를 빈칸으로 보내서, 글자 칸에 숫자 키보드를 띄워요.
export function RoundField({
  value = "",
  note,
  error,
}: {
  value?: string;
  note?: string; // 차수 메모
  error?: string;
}) {
  const [picked, setPicked] = useState(
    value === "" || QUICK.includes(value) ? value : CUSTOM,
  );

  return (
    <>
      <div
        role="group"
        aria-label="차수"
        data-invalid={error ? true : undefined}
        className="group flex flex-col gap-2"
      >
        <FieldLabel>차수</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {[...QUICK, CUSTOM].map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={picked === option}
              onClick={() => setPicked(picked === option ? "" : option)}
              className={`${chip} px-5 ${picked === option ? chipSelected : "bg-background"}`}
            >
              {option === CUSTOM ? "직접 적기" : `${option}차`}
            </button>
          ))}
        </div>
        {picked === CUSTOM ? (
          <input
            name="round"
            aria-label="차수 직접 적기"
            inputMode="numeric"
            autoComplete="off"
            maxLength={10}
            placeholder="예: 4"
            defaultValue={value}
            className={field}
          />
        ) : (
          <input type="hidden" name="round" value={picked} />
        )}
        <FieldError>{error}</FieldError>
      </div>
      <Field label="차수 메모">
        <input
          name="roundNote"
          placeholder="예: 직무 면접, 임원 면접"
          defaultValue={note}
          className={field}
        />
      </Field>
    </>
  );
}
