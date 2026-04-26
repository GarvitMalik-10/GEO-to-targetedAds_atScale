"use client";

interface StageHeaderProps {
  number: string;
  title: string;
  subtitle: string;
  status: "idle" | "running" | "done" | "error";
  count?: number;
}

export function StageHeader({ number, title, subtitle, status, count }: StageHeaderProps) {
  const statusColor =
    status === "done" ? "text-signal" : status === "running" ? "text-bone" : status === "error" ? "text-warn" : "text-bone-200";
  const statusText =
    status === "done" ? "COMPLETE" : status === "running" ? "RUNNING" : status === "error" ? "ERROR" : "IDLE";

  return (
    <div className="flex items-end justify-between border-b border-ink-200 pb-4 mb-6">
      <div className="flex items-baseline gap-6">
        <span className="font-mono text-xs text-bone-200 tracking-widest">{number}</span>
        <h2 className="font-serif text-3xl text-bone tracking-tightest leading-none">{title}</h2>
        <span className="font-mono text-xs text-bone-200 hidden md:block">— {subtitle}</span>
      </div>
      <div className="flex items-center gap-3 font-mono text-[10px] tracking-widest">
        {count !== undefined && (
          <span className="text-bone-200">{count} ITEMS</span>
        )}
        <span className={statusColor}>{statusText}</span>
      </div>
    </div>
  );
}
