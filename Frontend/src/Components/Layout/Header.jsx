import React from 'react';
import { Shield } from 'lucide-react';

export default function Header() {
  return (
    <header className="flex items-center justify-between border-b border-slate-800 pb-5 mb-10">
      <div className="flex items-center gap-3">
        <Shield className="h-8 w-8 text-sky-400" />
        <h1 className="text-2xl font-bold tracking-tight">Decoupled Security Intelligence Hub</h1>
      </div>
      <div className="flex items-center gap-2 text-xs bg-slate-800 px-3 py-1.5 rounded-md border border-slate-700">
        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
        UI Gateway Node: Port 5173
      </div>
    </header>
  );
}