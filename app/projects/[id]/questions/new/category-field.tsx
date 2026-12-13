import { Field } from "@/components/field";
import { CATEGORIES } from "@/lib/categories";

// S3. 질문 적기 화면의 카테고리 선택 칸이에요.
export function CategoryField({
  value,
  error,
}: {
  value: string;
  error?: string;
}) {
  return (
    <Field label="카테고리" error={error}>
      {/* key가 바뀌면 새로 그려서, 오류가 난 뒤에도 고른 값이 남아요. */}
      <select
        key={value}
        name="category"
        defaultValue={value}
        className="w-full rounded border px-3 py-2"
      >
        <option value="">선택 안 함</option>
        {CATEGORIES.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
    </Field>
  );
}
