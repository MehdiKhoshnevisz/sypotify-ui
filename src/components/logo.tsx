import { cn } from "@/lib/format";

/** Sapotify mark: four sound-wave bars on a green tile. */
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("shrink-0", className)} aria-hidden="true">
      <rect width="64" height="64" rx="18" className="fill-sp-green" />
      <g fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-sp-on-green">
        <path d="M18 27v10M28 19v26M38 24v16M48 29v6" />
      </g>
    </svg>
  );
}

export default function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      {!compact && <span className="text-lg font-bold tracking-tight">سایپوتیفای</span>}
    </span>
  );
}
