import { isEventType, recordEvent } from "@/lib/events";

// S14. 브라우저에서 일어난 행동(검색함, 결과 열기)을 받아 기록해요.
export async function POST(request: Request) {
  const type = await request.text();
  if (!isEventType(type)) return new Response(null, { status: 400 });

  await recordEvent(type);
  return new Response(null, { status: 204 });
}
