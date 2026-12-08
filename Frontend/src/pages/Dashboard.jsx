import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { animate } from 'animejs';
import {
  Inbox,
  RefreshCw,
  Search,
  Download,
  Printer,
  Link2,
  Paperclip,
  Cpu,
  KeyRound,
  Mail,
  Activity,
} from 'lucide-react';
import AuthCard from '../Components/Auth/AuthCard.jsx';
import AnalysisResultCard from '../Components/AnalysisResultCard.jsx';
import RiskGauge from '../Components/RiskGauge.jsx';
import FourPillarMatrix from '../Components/FourPillarMatrix.jsx';
import { ChartSkeleton } from '../Components/Skeletons.jsx';
import {
  TONE_CLASSES,
  downloadAnalysisJson,
  evaluateSecurityPosture,
} from '../utils/securityEvaluation.js';
import {
  executeLivePipeline,
  loadRecentMessages,
  selectCachedScan,
} from '../store/authSlice.js';

const ThreatChart = lazy(() => import('../Components/ThreatChart.jsx'));

function formatRelativeTime(dateStr) {
  if (!dateStr) return '';
  const ts = Date.parse(dateStr);
  if (Number.isNaN(ts)) return dateStr.slice(0, 16);
  const diffMin = Math.floor((Date.now() - ts) / 60000);
  if (diffMin < 1) return 'now';
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  return `${Math.floor(diffHr / 24)}d`;
}

export default function Dashboard() {
  const dispatch = useDispatch();
  const viewRef = useRef(null);
  const loadedTokenRef = useRef(null);
  const [inboxQuery, setInboxQuery] = useState('');

  const {
    token,
    success,
    loading,
    analysisResult,
    recentMessages,
    messagesLoading,
    selectedMessageId,
    scanHistory,
  } = useSelector((state) => state.auth);

  const hasAnalysis = Boolean(success && analysisResult);
  const posture = hasAnalysis ? evaluateSecurityPosture(analysisResult) : null;
  const tonePalette = posture ? TONE_CLASSES[posture.tone] : TONE_CLASSES.emerald;

  const historyMap = useMemo(() => {
    const map = new Map();
    scanHistory.forEach((entry) => {
      if (entry?.id) map.set(entry.id, entry);
    });
    return map;
  }, [scanHistory]);

  const filteredMessages = useMemo(() => {
    const q = inboxQuery.trim().toLowerCase();
    if (!q) return recentMessages;
    return recentMessages.filter((msg) =>
      [msg.parsed_domain, msg.sender_raw, msg.subject, msg.snippet]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(q))
    );
  }, [recentMessages, inboxQuery]);

  useEffect(() => {
    if (token && loadedTokenRef.current !== token) {
      loadedTokenRef.current = token;
      dispatch(loadRecentMessages(token));
    }
    if (!token) {
      loadedTokenRef.current = null;
    }
  }, [token, dispatch]);

  useEffect(() => {
    if (!viewRef.current) return undefined;
    const anim = animate(viewRef.current, {
      opacity: [0, 1],
      translateY: [14, 0],
      duration: 650,
      ease: 'outExpo',
    });
    return () => anim?.revert?.();
  }, []);

  const handleSelectMessage = (msgId) => {
    if (historyMap.has(msgId)) {
      dispatch(selectCachedScan(msgId));
      return;
    }
    dispatch(executeLivePipeline({ token, messageId: msgId }));
  };

  const meta = analysisResult?.email_metadata || {};

  return (
    <div ref={viewRef} className="w-full py-6 max-w-[1600px] mx-auto flex flex-col gap-6">
      {/* =====================================================================
          TOP ACTION BAR
          ===================================================================== */}
      <div className="w-full border-b border-[#1f1f1f] pb-5 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4">
        <div>
          <p className="font-mono text-sky-400 text-xs tracking-widest mb-1 uppercase">
            / 02 SOC Telemetry Console
          </p>
          <h1 className="text-3xl md:text-4xl font-black tracking-tighter text-white">
            COMMAND CENTER
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] no-print">
          <div className="border border-[#1f1f1f] bg-[#0a0a0a] px-3 py-1.5 rounded-lg flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                hasAnalysis ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            <span className="text-neutral-500">ENGINE:</span>
            <span className={hasAnalysis ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
              {hasAnalysis ? 'ACTIVE' : 'STANDBY'}
            </span>
          </div>

          <div className="border border-[#1f1f1f] bg-[#0a0a0a] px-3 py-1.5 rounded-lg text-neutral-400">
            SCOPE: <span className="text-sky-400">GMAIL.READONLY</span>
          </div>

          {hasAnalysis && (
            <>
              <button
                type="button"
                onClick={() => downloadAnalysisJson(analysisResult)}
                className="border border-sky-400/40 bg-sky-400/10 text-sky-400 hover:bg-sky-400 hover:text-black px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer uppercase"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="border border-[#1f1f1f] bg-[#0a0a0a] text-neutral-300 hover:text-white hover:border-neutral-600 px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer uppercase"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Report</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* =====================================================================
          12-COLUMN SPLIT WORKSPACE (4 / 8)
          ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (4 cols): AuthCard + 1-Click Recent Inbox */}
        <div className="lg:col-span-4 flex flex-col gap-4 no-print">
          <AuthCard />

          {token && (
            <div className="cyber-border bg-[#0a0a0a]/90 backdrop-blur-md rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-[#181818] pb-2.5">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-white uppercase tracking-wider">
                  <Inbox className="w-3.5 h-3.5 text-sky-400" />
                  <span>Recent Inbox (1-Click Scan)</span>
                </div>
                <button
                  type="button"
                  onClick={() => dispatch(loadRecentMessages(token))}
                  disabled={messagesLoading}
                  title="Refresh recent inbox"
                  className="text-neutral-400 hover:text-sky-400 p-1 rounded cursor-pointer disabled:opacity-40"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${messagesLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {/* Search / Filter Input */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={inboxQuery}
                  onChange={(e) => setInboxQuery(e.target.value)}
                  placeholder="Filter domain or subject..."
                  className="w-full bg-[#050505] border border-[#1f1f1f] rounded-lg pl-8 pr-3 py-2 text-xs font-mono text-white placeholder:text-neutral-600 focus:outline-none focus:border-sky-400"
                />
              </div>

              {messagesLoading && recentMessages.length === 0 ? (
                <div className="space-y-2 py-2">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="h-14 rounded-lg bg-[#050505] border border-[#181818] animate-pulse" />
                  ))}
                </div>
              ) : filteredMessages.length === 0 ? (
                <p className="font-mono text-[11px] text-neutral-500 py-4 text-center">
                  {recentMessages.length === 0
                    ? 'No recent inbox messages loaded.'
                    : 'No inbox messages match your filter.'}
                </p>
              ) : (
                <div className="max-h-96 overflow-y-auto custom-scroll space-y-2 pr-1">
                  {filteredMessages.map((msg) => {
                    const isSelected = selectedMessageId === msg.id;
                    const cached = historyMap.get(msg.id);
                    const cachedTone = cached ? TONE_CLASSES[cached.tone] : null;
                    return (
                      <button
                        key={msg.id}
                        type="button"
                        disabled={loading}
                        onClick={() => handleSelectMessage(msg.id)}
                        className={`w-full text-left p-3 rounded-lg border transition-all cursor-pointer disabled:opacity-60 ${
                          isSelected
                            ? 'border-sky-400/70 bg-sky-400/10'
                            : 'border-[#181818] bg-[#050505] hover:border-neutral-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#0a0a0a] border border-[#1f1f1f] text-sky-400 truncate max-w-[65%]">
                            {msg.parsed_domain || msg.sender_raw || 'unknown'}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            {cachedTone && (
                              <span
                                className="inline-flex items-center gap-1 font-mono text-[9px] text-neutral-400"
                                title={`Cached scan: ${cached.riskIndex}% (${cached.threatLevel})`}
                              >
                                <span className={`w-2 h-2 rounded-full ${cachedTone.dot}`} />
                                {cached.riskIndex}%
                              </span>
                            )}
                            <span className="font-mono text-[10px] text-neutral-500">
                              {formatRelativeTime(msg.date)}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs font-medium text-white truncate mt-1.5">
                          {msg.subject || '(No subject)'}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column (8 cols): Telemetry Output or Onboarding Schematic */}
        <div className="lg:col-span-8 flex flex-col gap-5 w-full">
          {hasAnalysis && posture ? (
            <>
              {/* 1. Executive Posture Banner + Animated SVG Risk Gauge */}
              <div
                className={`border ${tonePalette.border} bg-[#0a0a0a]/90 backdrop-blur-md rounded-xl p-5 md:p-6 flex flex-col sm:flex-row items-center gap-6`}
              >
                <RiskGauge
                  riskIndex={posture.riskIndex}
                  tone={posture.tone}
                  threatLevel={posture.threatLevel}
                />

                <div className="flex-1 min-w-0 text-center sm:text-left space-y-3">
                  <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
                    <span
                      className={`font-mono text-[10px] font-bold px-2.5 py-0.5 rounded border ${tonePalette.border} ${tonePalette.bg} ${tonePalette.text} uppercase`}
                    >
                      {posture.threatLevel} THREAT POSTURE
                    </span>
                    <span className="font-mono text-[10px] text-neutral-500">
                      {posture.statusTag}
                    </span>
                  </div>

                  <h2 className="text-xl md:text-2xl font-black tracking-tight text-white">
                    {posture.headline}
                  </h2>

                  <p className="font-mono text-xs text-neutral-300 leading-relaxed">
                    {posture.summary}
                  </p>

                  {/* Quick Pill Counters */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 font-mono text-[11px]">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#050505] border border-[#181818] text-neutral-300">
                      <Link2 className="w-3 h-3 text-sky-400" />
                      LINKS: <strong className="text-white">{meta.links_count ?? 0}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#050505] border border-[#181818] text-neutral-300">
                      <Paperclip className="w-3 h-3 text-emerald-400" />
                      ATTACHMENTS:{' '}
                      <strong className="text-white">{meta.attachments_count ?? 0}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#050505] border border-[#181818] text-neutral-300">
                      <Cpu className="w-3 h-3 text-sky-400" />
                      ML RISK: <strong className={tonePalette.text}>{posture.mlPercent}%</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Side-by-Side Visual Telemetry Grid */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
                {/* Left: 5-Axis Radar Chart */}
                <div className="cyber-border bg-[#0a0a0a]/90 backdrop-blur-md rounded-xl p-5 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between border-b border-[#181818] pb-3">
                    <div>
                      <h3 className="text-base font-bold text-white tracking-tight uppercase">
                        5-Axis Integrity Radar
                      </h3>
                      <p className="font-mono text-[11px] text-neutral-500">
                        Higher radius indicates stronger posture
                      </p>
                    </div>
                    <span className="font-mono text-[10px] bg-sky-400/10 text-sky-400 border border-sky-400/30 px-2 py-0.5 rounded">
                      LIVE RADAR
                    </span>
                  </div>

                  <div className="bg-[#050505] border border-[#181818] rounded-lg p-3">
                    <Suspense fallback={<ChartSkeleton />}>
                      <ThreatChart />
                    </Suspense>
                  </div>
                </div>

                {/* Right: 4-Pillar Auth Matrix */}
                <FourPillarMatrix data={analysisResult} />
              </div>

              {/* 3. Tabbed Deep-Dive Inspector */}
              <AnalysisResultCard data={analysisResult} />
            </>
          ) : (
            /* Idle State: Interactive 3-Step Visual Onboarding Schematic */
            <div className="w-full border border-dashed border-[#1f1f1f] bg-[#0a0a0a]/80 backdrop-blur-md rounded-xl p-8 md:p-10 flex flex-col justify-center items-center text-center gap-8 min-h-110">
              <div className="space-y-2 max-w-md">
                <div className="w-12 h-12 rounded-xl border border-sky-400/40 bg-sky-400/10 flex items-center justify-center text-sky-400 mx-auto mb-4">
                  <Activity className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-black tracking-tight text-white uppercase">
                  Awaiting Telemetry Session
                </h2>
                <p className="font-mono text-xs text-neutral-400">
                  Connect Google OAuth on the left to auto-scan your latest message and unlock 1-click inbox switching.
                </p>
              </div>

              <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
                {[
                  {
                    step: '01',
                    title: 'Link Identity',
                    sub: 'Google OAuth (gmail.readonly)',
                    icon: KeyRound,
                    active: Boolean(token),
                  },
                  {
                    step: '02',
                    title: 'Select Email',
                    sub: 'Auto-scan or 1-click inbox pick',
                    icon: Mail,
                    active: recentMessages.length > 0,
                  },
                  {
                    step: '03',
                    title: 'Inspect Telemetry',
                    sub: 'Gauge, Radar, DNS & JSON',
                    icon: Activity,
                    active: loading,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.step}
                      className={`rounded-xl p-4 border transition-all ${
                        item.active
                          ? 'border-emerald-400/50 bg-emerald-400/10'
                          : 'border-[#181818] bg-[#050505]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[10px] text-sky-400 font-bold">
                          STEP {item.step}
                        </span>
                        <Icon
                          className={`w-4 h-4 ${
                            item.active ? 'text-emerald-400' : 'text-neutral-500'
                          }`}
                        />
                      </div>
                      <div className="font-bold text-sm text-white">{item.title}</div>
                      <div className="font-mono text-[11px] text-neutral-500 mt-1">
                        {item.sub}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
