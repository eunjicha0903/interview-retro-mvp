import Link from "next/link";
import { Icon } from "@/components/icon";
import { focusRing } from "@/components/styles";

// 화면 왼쪽 위의 뒤로 가기예요. label은 화면을 읽어 주는 기능에서 쓰여요.
export function BackLink({
  href = "/",
  label = "처음으로",
}: {
  href?: string;
  label?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={`-ml-3 flex size-11 shrink-0 items-center justify-center rounded-control ${focusRing}`}
    >
      <Icon name="back" />
    </Link>
  );
}
