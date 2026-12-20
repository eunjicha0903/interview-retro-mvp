import Link from "next/link";
import { card, mainButton } from "@/components/styles";

// 불러오는 중
export function LoadingCard({ text = "불러오는 중…" }: { text?: string }) {
  return (
    <p role="status" className={`${card} py-10 text-center text-sm text-sub`}>
      {text}
    </p>
  );
}

// 불러오지 못함
export function ErrorCard({ text }: { text: string }) {
  return (
    <p role="alert" className={`${card} text-sm text-error`}>
      {text}
    </p>
  );
}

// 보여 줄 것이 없음. action을 주면 다음에 할 일을 메인 버튼으로 보여 줘요.
export function EmptyCard({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className={`${card} py-10 text-center`}>
      <p className="font-semibold break-words">{title}</p>
      {description && <p className="mt-2 text-sm text-sub">{description}</p>}
      {action && (
        <Link href={action.href} className={`${mainButton} mt-6 w-full`}>
          {action.label}
        </Link>
      )}
    </div>
  );
}
