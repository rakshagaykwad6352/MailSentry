import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { animate } from 'animejs';
import { Inbox, RefreshCw } from 'lucide-react';
import AuthCard from '../Components/Auth/AuthCard.jsx';
import ThreatChart from '../Components/ThreatChart.jsx';
import AnalysisResultCard from '../Components/AnalysisResultCard.jsx';
import { evaluateSecurityPosture } from '../utils/securityEvaluation.js';
import { executeLivePipeline, loadRecentMessages } from '../Slice/authSlice.js';

const TONE_STYLES = {
  emerald: {
    container: 'border-emerald-500/30 bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.08),transparent)]',
    tag: 'text-emerald-500/60',
    icon: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    level: 'text-emerald-400',
  },
  sky: {
    container: 'border-sky-500/30 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.08),transparent)]',
    tag: 'text-sky-500/60',
    icon: 'border-sky-500/30 bg-sky-500/10 text-sky-400',
    level: 'text-sky-400',
  },
  amber: {
    container: 'border-amber-500/40 bg-[radial-gradient(circle_at_top_left,rgba(245,158,11,0.08),transparent)]',
    tag: 'text-amber-500/60',
    icon: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
    level: 'text-amber-400',
  },
  rose: {
    container: 'border-rose-500/50 bg-[radial-gradient(circle_at_top_left,rgba(244,63,94,0.12),transparent)]',
    tag: 'text-rose-400/70',
    icon: 'border-rose-500/40 bg-rose-500/10 text-rose-400',
    level: 'text-rose-400',
  },
};

export default function Dashboard() {
  const dispatch = useDispatch();
  const viewRef = useRef(null);
  const loadedTokenRef = useRef(null);
  const {
    token,
    success,
    loading,
    analysisResult,
    recentMessages,
    messagesLoading,
    selectedMessageId,
  } = useSelector((state) => state.auth);
  const hasAnalysis = Boolean(success && analysisResult);
  const posture = hasAnalysis ? evaluateSecurityPosture(analysisResult) : null;
  const toneStyle = posture ? TONE_STYLES[posture.tone] : TONE_STYLES.emerald;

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
    if (!viewRef.current) return;
    const anim = animate(viewRef.current, {
      opacity: [0, 1],
      translateY: [20, 0],
      duration: 800,
      ease: 'outExpo',
    });
    return () => anim?.revert?.();
  }, []);

  return (
    <div ref={viewRef} className="w-full px-2 md:px-8 py-8 max-w-[1600px] mx-auto flex flex-col gap-8">
      
      {/* =====================================================================
          EXECUTIVE CONTROL HEADER
          ===================================================================== */}
      <div className="w-full border-b border-[#1f1f1f] pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <p className="font-mono text-sky-400 text-xs tracking-widest mb-1 uppercase">/ System Central Operative</p>
          <h2 className="text-3xl md:text-4xl font-black tracking-tight text-white">COMMAND CENTER</h2>
        </div>
        
        {/* Live System Status Badges */}
        <div className="flex items-center gap-3 font-mono text-[11px]">
          <div className="border border-[#1f1f1f] bg-[#0a0a0a] px-3.5 py-1.5 rounded-lg flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${hasAnalysis ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
            <span className="text-neutral-400">ENGINE STATUS:</span>
            <span className={hasAnalysis ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
              {hasAnalysis ? 'ACTIVE DISPATCH' : 'STANDBY'}
            </span>
          </div>
          <div className="border border-[#1f1f1f] bg-[#0a0a0a] px-3.5 py-1.5 rounded-lg text-neutral-400 hidden sm:inline-block">
            SHIELD LAYER: <span className="text-white">ENFORCED</span>
          </div>
        </div>
      </div>

      {/* =====================================================================
          MAIN GRID INTERFACE
          ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Authentication Handshake Gate */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <AuthCard />

          {token && (
            <div className="border border-[#1f1f1f] bg-[#0a0a0a]/90 rounded-xl p-4 space-y-3">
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

              {messagesLoading && recentMessages.length === 0 ? (
                <p className="font-mono text-[11px] text-neutral-500 py-3 text-center">
                  Loading recent inbox messages...
                </p>
              ) : recentMessages.length === 0 ? (
                <p className="font-mono text-[11px] text-neutral-500 py-3 text-center">
                  No recent inbox messages loaded yet.
                </p>
              ) : (
                <div className="max-h-72 overflow-y-auto custom-scroll space-y-2 pr-1">
                  {recentMessages.map((msg) => {
                    const isSelected = selectedMessageId === msg.id;
                    return (
                      <button
                        key={msg.id}
                        type="button"
                        disabled={loading}
                        onClick={() => dispatch(executeLivePipeline({ token, messageId: msg.id }))}
                        className={`w-full text-left p-2.5 rounded-lg border transition-all cursor-pointer disabled:opacity-60 ${
                          isSelected
                            ? 'border-sky-400/60 bg-sky-400/10'
                            : 'border-[#181818] bg-[#060606] hover:border-neutral-600'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-sky-400 truncate">
                            {msg.parsed_domain || msg.sender_raw || 'Unknown sender'}
                          </span>
                          {isSelected && (
                            <span className="font-mono text-[9px] text-emerald-400 shrink-0">ACTIVE</span>
                          )}
                        </div>
                        <p className="text-xs font-medium text-white truncate mt-0.5">{msg.subject}</p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div className="border border-[#1f1f1f] bg-[#0a0a0a]/60 p-4 rounded-xl font-mono text-[11px] text-neutral-400 leading-relaxed">
            <span className="text-neutral-200 font-bold block mb-1 uppercase">Security Assistance</span>
            Authorize via Google OAuth above to automatically inspect your latest email—or click any message in your Recent Inbox list to scan it immediately.
          </div>
        </div>

        {/* Right Column: Visual Feedback Layer */}
        <div className="lg:col-span-8 flex flex-col gap-6 w-full">
          {hasAnalysis && posture ? (
            <>
              {/* Dynamic Executive Security Posture Banner */}
              <div className={`w-full border ${toneStyle.container} p-6 rounded-xl relative overflow-hidden group`}>
                <div className={`hidden sm:block absolute top-0 right-0 p-3.5 font-mono text-[9px] ${toneStyle.tag} select-none`}>
                  {posture.statusTag}
                </div>
                
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-lg border ${toneStyle.icon} flex items-center justify-center text-xl shrink-0`}>
                      {posture.icon}
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-white tracking-tight uppercase">
                        {posture.headline}
                      </h4>
                      <p className="font-mono text-xs text-neutral-300 mt-1 max-w-xl leading-relaxed">
                        {posture.summary}
                      </p>
                    </div>
                  </div>

                  {/* High-Level Non-Technical Summary Numbers */}
                  <div className="grid grid-cols-2 gap-4 border-t md:border-t-0 md:border-l border-[#1f1f1f] pt-4 md:pt-0 md:pl-6 shrink-0 min-w-45">
                    <div>
                      <span className="block font-mono text-[10px] text-neutral-500">THREAT LEVEL</span>
                      <span className={`text-xl font-black font-mono ${toneStyle.level} uppercase tracking-tight`}>
                        {posture.threatLevel}
                      </span>
                    </div>
                    <div>
                      <span className="block font-mono text-[10px] text-neutral-500">RISK INDEX</span>
                      <span className="text-xl font-black font-mono text-white tracking-tight">
                        {posture.riskIndex}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Context-Aware Analysis Results */}
              <div className="transition-all duration-500 transform translate-y-0">
                <AnalysisResultCard data={analysisResult} />
              </div>
              
              {/* Visual Analytics Block */}
              <div className="border border-[#1f1f1f] bg-[#0a0a0a]/90 p-6 md:p-8 relative overflow-hidden group rounded-xl">
                <div className="absolute top-0 left-0 w-full h-px bg-linear-to-r from-transparent via-sky-500/40 to-transparent"></div>
                
                <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#161616] pb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white tracking-tight">VECTOR SYNTHESIS</h3>
                    <p className="font-mono text-xs text-neutral-400 mt-0.5">
                      Multi-axis integrity map across NLP safety, MX, SPF, DMARC, and DKIM signals (higher = healthier).
                    </p>
                  </div>
                  <span className="font-mono text-[10px] bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2.5 py-1 rounded-md self-start sm:self-center">
                    LIVE RADAR
                  </span>
                </div>

                <div className="w-full bg-[#050505] p-4 rounded-lg border border-[#161616]">
                  <ThreatChart />
                </div>
              </div>
            </>
          ) : (
            /* Onboarding Gateway State (Before Pipeline is Active) */
            <div className="w-full min-h-115 border border-[#1f1f1f] border-dashed bg-[#070707]/70 backdrop-blur-xs rounded-xl p-8 flex flex-col justify-center items-center text-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.03)_0%,transparent_70%)]"></div>
              
              <div className="relative z-10 max-w-md mx-auto flex flex-col items-center">
                <div className="w-16 h-16 border border-[#1f1f1f] rounded-full flex items-center justify-center bg-[#050505] text-neutral-600 font-mono text-xl mb-6 shadow-xl group-hover:border-sky-500/50 transition-colors duration-500">
                  📡
                </div>

                <h4 className="text-lg font-bold text-white tracking-tight uppercase mb-2">
                  Awaiting Pipeline Integration
                </h4>
                
                <p className="font-mono text-xs text-neutral-500 leading-relaxed mb-8">
                  The matrix is currently safe and offline. Authenticate using your security key wrapper on the left to securely stream live ecosystem calculations here.
                </p>

                {/* Micro-Step Flow Diagram */}
                <div className="w-full grid grid-cols-3 gap-2 font-mono text-[10px] text-neutral-600 border-t border-[#151515] pt-6">
                  <div className="flex flex-col items-center">
                    <span className="text-neutral-400 font-bold block mb-1">STEP 01</span>
                    <span>LINK IDENTITY</span>
                  </div>
                  <div className="flex flex-col items-center border-x border-[#151515]">
                    <span className="text-neutral-600 block mb-1">STEP 02</span>
                    <span>FETCH STREAMS</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-neutral-600 block mb-1">STEP 03</span>
                    <span>VIEW PLOTS</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
    </div>
  );
}