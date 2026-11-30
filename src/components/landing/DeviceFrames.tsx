import { Lock } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/* Each frame is an outer size container so the frame's own radius and padding
   (and everything inside) scale with its rendered width via cqw units. */

export function BrowserFrame({ url, className, children }: { url: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn("@container", className)}>
      <div className="overflow-hidden rounded-[2.6cqw] bg-white shadow-device ring-1 ring-plum-900/8">
        <div className="flex items-center gap-[1.6cqw] border-b border-plum-900/6 bg-ivory-100 px-[2.4cqw] py-[1.5cqw]">
          <span className="flex gap-[0.9cqw]" aria-hidden="true">
            <span className="size-[1.3cqw] rounded-full bg-[#ee8a7c]" />
            <span className="size-[1.3cqw] rounded-full bg-[#f2c66d]" />
            <span className="size-[1.3cqw] rounded-full bg-[#8fcf9a]" />
          </span>
          <span className="mx-auto flex items-center gap-[0.8cqw] rounded-full bg-white px-[2.4cqw] py-[0.7cqw] text-[1.6cqw] font-semibold text-ink-muted ring-1 ring-plum-900/6">
            <Lock className="size-[1.6cqw]" strokeWidth={2.4} />
            {url}
          </span>
          <span className="w-[5cqw]" />
        </div>
        {children}
      </div>
    </div>
  );
}

export function PhoneFrame({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("@container", className)}>
      <div className="rounded-[17cqw] bg-plum-950 p-[3.2cqw] shadow-device ring-1 ring-white/10">
        <div className="relative overflow-hidden rounded-[14cqw]">
          <span
            aria-hidden="true"
            className="absolute top-[2.6cqw] left-1/2 z-20 h-[7cqw] w-[30cqw] -translate-x-1/2 rounded-full bg-plum-950"
          />
          {children}
        </div>
      </div>
    </div>
  );
}
