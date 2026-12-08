import React from 'react';

export function RouteSkeleton({ label = 'INITIALIZING MODULE...' }) {
  return (
    <div className="w-full max-w-[1600px] mx-auto px-2 md:px-8 py-10 space-y-6 animate-pulse">
      <div className="border-b border-[#1f1f1f] pb-6 flex justify-between items-end">
        <div className="space-y-3">
          <div className="h-3 w-36 bg-[#141414] rounded" />
          <div className="h-9 w-72 bg-[#141414] rounded" />
        </div>
        <div className="h-8 w-44 bg-[#141414] rounded-lg hidden sm:block" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 h-72 rounded-xl border border-[#1f1f1f] bg-[#0a0a0a]" />
        <div className="lg:col-span-8 h-72 rounded-xl border border-[#1f1f1f] bg-[#0a0a0a] flex items-center justify-center">
          <span className="font-mono text-xs text-sky-400/70 tracking-widest uppercase">
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}

export function HubSkeleton() {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-44 h-44 rounded-2xl border border-sky-400/20 bg-sky-400/5 animate-pulse flex items-center justify-center">
        <span className="font-mono text-[10px] text-sky-400/70 tracking-widest uppercase">
          WEBGL HUB...
        </span>
      </div>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="w-full h-75 rounded-lg bg-[#050505] border border-[#181818] flex items-center justify-center animate-pulse">
      <span className="font-mono text-xs text-neutral-500 tracking-widest uppercase">
        RENDERING VECTOR RADAR...
      </span>
    </div>
  );
}
