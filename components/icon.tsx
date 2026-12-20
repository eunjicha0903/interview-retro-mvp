const PATHS = {
  back: "m15 18-6-6 6-6",
  down: "m6 9 6 6 6-6",
  up: "m6 15 6-6 6 6",
  search: "M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm3 9-4.5-4.5",
};

export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-5 shrink-0 fill-none stroke-current stroke-2"
    >
      <path d={PATHS[name]} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
