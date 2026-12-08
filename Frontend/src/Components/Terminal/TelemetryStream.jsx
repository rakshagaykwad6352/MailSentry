import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Server, Search, Copy, Check } from 'lucide-react';

export default function TelemetryStream({ data: overrideData = null }) {
  const { analysisResult, loading, error } = useSelector((state) => state.auth);
  const activePayload = overrideData || analysisResult;
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const formattedLines = useMemo(() => {
    if (!activePayload) return [];
    return JSON.stringify(activePayload, null, 2).split('\n');
  }, [activePayload]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredLines = useMemo(() => {
    if (!normalizedQuery) return formattedLines.map((text, idx) => ({ lineNo: idx + 1, text }));
    return formattedLines
      .map((text, idx) => ({ lineNo: idx + 1, text }))
      .filter((item) => item.text.toLowerCase().includes(normalizedQuery));
  }, [formattedLines, normalizedQuery]);

  const handleCopyJson = async () => {
    if (!activePayload) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(activePayload, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-[#050505] border border-[#181818] rounded-lg p-4 font-mono text-xs flex flex-col gap-3">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-[#181818] pb-3">
        <div className="flex items-center gap-2 text-neutral-400">
          <Server className="h-3.5 w-3.5 text-sky-400 shrink-0" />
          <span className="text-[11px] uppercase tracking-wider">
            RAW_JSON_STREAM // {filteredLines.length} LINES
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter JSON payload..."
              className="w-full bg-[#0a0a0a] border border-[#1f1f1f] rounded-md pl-8 pr-2.5 py-1.5 text-[11px] text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-sky-400"
            />
          </div>

          <button
            type="button"
            onClick={handleCopyJson}
            disabled={!activePayload}
            className="border border-[#1f1f1f] bg-[#0a0a0a] hover:border-sky-400/50 text-neutral-300 hover:text-white rounded-md px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? 'COPIED' : 'COPY'}</span>
          </button>
        </div>
      </div>

      {/* JSON Viewport */}
      <div className="max-h-80 overflow-y-auto custom-scroll pr-1">
        {!activePayload && !loading && !error && (
          <div className="text-neutral-500 py-10 text-center">
            [SYSTEM IDLE]: AWAITING TELEMETRY PAYLOAD...
          </div>
        )}
        {loading && !activePayload && (
          <div className="text-sky-400 animate-pulse py-6">
            &gt; INGESTING INBOUND SECURITY SIGNATURES...
          </div>
        )}
        {error && !activePayload && (
          <div className="text-rose-400 font-bold py-4">&gt; [ERROR]: {error}</div>
        )}
        {activePayload && filteredLines.length === 0 && (
          <div className="text-neutral-500 py-8 text-center">
            No JSON lines match &quot;{query}&quot;.
          </div>
        )}
        {activePayload && filteredLines.length > 0 && (
          <div className="space-y-0.5 text-[11px] leading-relaxed">
            {filteredLines.map(({ lineNo, text }) => (
              <div key={lineNo} className="flex gap-3 hover:bg-[#0c0c0c] px-1.5 rounded">
                <span className="text-neutral-600 select-none w-7 text-right shrink-0">
                  {lineNo}
                </span>
                <span className="text-emerald-400 whitespace-pre-wrap break-all">{text}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
