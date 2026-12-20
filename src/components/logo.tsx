import { IconWaveform } from "@kashi-ui/icons/react";
import { cn } from "@/lib/format";

export function LogoMark({ className = "size-10" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid shrink-0 place-items-center rounded-xl bg-sp-green text-sp-on-green shadow-sp-brand", className)}>
      <IconWaveform className="size-1/2" />
    </span>
  );
}

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <LogoMark />
      <span>
        <span className="block text-lg font-black tracking-tight">سایپوتیفای</span>
        {!compact && <span className="block text-xs text-sp-secondary">با هم گوش می‌دیم</span>}
      </span>
    </span>
  );
}
