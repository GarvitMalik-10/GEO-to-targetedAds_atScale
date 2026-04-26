"use client";

interface HeaderProps {
  brandName: string;
  scanDate: string;
  isRunning: boolean;
}

export function Header({ brandName, scanDate, isRunning }: HeaderProps) {
  return (
    <header className="border-b border-ink-200 bg-ink-50/60 backdrop-blur sticky top-0 z-50">
      <div className="max-w-[1400px] mx-auto px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-2xl italic text-bone leading-none">geo</span>
            <span className="font-mono text-xs text-bone-200 uppercase tracking-widest">to</span>
            <span className="font-serif text-2xl italic text-signal leading-none">ads</span>
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs font-mono text-bone-200">
            <span className="dot-pulse animate-pulse-dot" />
            <span>{isRunning ? "PIPELINE ACTIVE" : "READY"}</span>
          </div>
        </div>
        <div className="flex items-center gap-6 text-xs font-mono">
          <div className="flex flex-col items-end">
            <span className="text-bone-200 uppercase tracking-widest text-[10px]">BRAND</span>
            <span className="text-bone">{brandName}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-bone-200 uppercase tracking-widest text-[10px]">SCAN</span>
            <span className="text-bone">{scanDate}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-bone-200 uppercase tracking-widest text-[10px]">DATA SOURCE</span>
            <span className="text-signal">peec mcp</span>
          </div>
        </div>
      </div>
    </header>
  );
}
