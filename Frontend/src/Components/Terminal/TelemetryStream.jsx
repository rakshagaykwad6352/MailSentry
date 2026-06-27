import React from 'react';
import { useSelector } from 'react-redux';
import { Server, Terminal, ShieldAlert } from 'lucide-react';

export default function TerminalLogs() {
  const { analysisResult, loading, error } = useSelector((state) => state.auth);

  // Computed state indicators based on your Day 2 workflow rules
  const isIdle = !analysisResult && !loading && !error;
  const isLoading = loading;
  const showResults = !loading && analysisResult;

  return (
    <div className="bg-slate-950 rounded-xl p-6 border border-slate-800 font-mono text-xs text-emerald-400 shadow-inner min-h-95 flex flex-col justify-between">
      {/* Console Top Indicator bar */}
      <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4 text-slate-500">
        <div className="flex items-center gap-2">
          <Server className="h-4 w-4 text-sky-400" />
          <span>SECURE SEC_SHELL // TRANSMISSION_LOGS</span>
        </div>
        <Terminal className="h-4 w-4" />
      </div>

      {/* Dynamic Main Logs Frame */}
      <div className="flex-1 overflow-y-auto space-y-2">
        {isIdle && (
          <div className="text-slate-600 animate-pulse py-12 text-center">
            [SYSTEM IDLE]: Awaiting client identity payload transmission authorization vector...
          </div>
        )}

        {isLoading && (
          <div className="space-y-3 py-6">
            <p className="text-sky-400 animate-pulse"> INGESTING INBOUND SECURITY SIGNATURE TRANSFERS...</p>
            <p className="text-slate-500 font-sans pl-4"> Request directed to upstream API gateway context...</p>
            <p className="text-emerald-500/70 animate-pulse pl-4 font-mono"> Parsing Gmail message headers, linguistic risk engines, and network zones...</p>
          </div>
        )}

        {error && (
          <div className="text-rose-400 bg-rose-950/20 border border-rose-900/50 p-4 rounded-lg flex items-start gap-3 font-sans">
            <ShieldAlert className="h-5 w-5 shrink-0 text-rose-500" />
            <div>
              <p className="font-bold">SYSTEM THREAD CRASH DETECTED</p>
              <p className="font-mono text-xs mt-1 text-rose-300/90">{error}</p>
            </div>
          </div>
        )}

        {showResults && (
          <div className="space-y-4">
            <div className="text-emerald-500 font-bold border-b border-emerald-950 pb-2">
               PIPELINE INTEGRATION SEQUENCE COMPLETED SUCCESSFULLY
            </div>
            <pre className="whitespace-pre-wrap break-all leading-relaxed bg-slate-900/50 p-3 rounded border border-slate-900 shadow-inner text-emerald-300">
              {JSON.stringify(analysisResult, null, 2)}
            </pre>
          </div>
        )}
      </div>

      {/* Static Footer Status Bar */}
      <div className="border-t border-slate-900 pt-3 mt-4 flex items-center justify-between text-slate-600 text-[10px]">
        <span>NODE ID: GATEWAY_5173</span>
        <span>STATUS: {loading ? "COMPUTING" : "READY"}</span>
      </div>
    </div>
  );
}