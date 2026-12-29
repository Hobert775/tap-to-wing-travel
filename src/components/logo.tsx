import { Link } from "@tanstack/react-router";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="TAPSKY Airlines home">
      <svg viewBox="0 0 32 32" className="size-9 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="9" className="fill-sky" />
        <path
          d="M5 19.5c6-.5 13-3.5 22-11-3 8-9 14.5-17.5 15.5L13 19.8z"
          className="fill-navy"
        />
      </svg>
      <span className="leading-none">
        <span className="block text-lg font-extrabold tracking-[0.14em]">TAPSKY</span>
        <span className="block text-[10px] font-semibold uppercase tracking-[0.42em] text-sky">
          Airlines
        </span>
      </span>
    </Link>
  );
}
