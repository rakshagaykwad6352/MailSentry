import React from 'react';
import { useSelector } from 'react-redux';
import { Server, Terminal as TerminalIcon, RefreshCw } from 'lucide-react';

export default function TelemetryStream() {
  // Pull state elements matching the architecture metrics
  const { analysisResult, loading } = useSelector((state) => state.auth);

  return (
    <div className="lg:col-span-2 bg-slate-850 p-6 rounded-xl border border-slate-800 min-h-112.5 flex flex-col">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
        <div className="flex items-center gap-2">
          <Server className="h-5 w-5 text-sky-400" />
          <h2 className="text-lg font-semibold text-slate-200">Asynchronous Telemetry Stream</h2>
        </div>
        <TerminalIcon className="h-4 w-4 text-slate-500" />
      </div>

      {!analysisResult && !loading && (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-sm space-y-1">
          <p>System Engine Status: IDLE</p>
          <p className="text-xs text-slate-600">Awaiting user context injection routing variables.</p>
        </div>
      )}

      {loading && (
        <div className="flex-1 flex flex-col items-center justify-center text-sky-400 text-sm space-y-3">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <p className="animate-pulse tracking-wide font-medium">Resolving Remote MX Zones & Classifying Token Headers...</p>
        </div>
      )}

      {analysisResult && (
        <div className="flex-1 flex flex-col">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Immutable JSON Log Document:</span>
          <pre className="flex-1 bg-slate-950 p-4 rounded-lg border border-slate-800 text-emerald-400 font-mono text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed shadow-inner">
            {JSON.stringify(analysisResult, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}