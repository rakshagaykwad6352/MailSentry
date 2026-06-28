import React from 'react';
import { useSelector } from 'react-redux';
import { Server, Terminal, ShieldAlert } from 'lucide-react';

export default function TelemetryStream() {
  const { analysisResult, loading, error } = useSelector((state) => state.auth);

  return (
    <div className="bg-cyber-panel border border-[#1f1f1f] p-6 font-mono text-xs text-cyber-emerald shadow-inner min-h-100 flex flex-col">
      <div className="flex items-center justify-between border-b border-[#1f1f1f] pb-3 mb-4 text-cyber-muted">
        <div className="flex items-center gap-2"><Server className="h-4 w-4 text-cyber-sky" /> <span>SEC_SHELL // TRANSMISSION_LOGS</span></div>
        <Terminal className="h-4 w-4" />
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {!analysisResult && !loading && !error && <div className="text-cyber-muted py-12 text-center">[SYSTEM IDLE]: AWAITING VECTOR AUTHORIZATION...</div>}
        {loading && <div className="text-cyber-sky animate-pulse">&gt; INGESTING INBOUND SECURITY SIGNATURES...</div>}
        {error && <div className="text-red-500 font-bold">&gt; [ERROR]: {error}</div>}
        {analysisResult && (
          <pre className="text-cyber-emerald">
            {JSON.stringify(analysisResult, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}