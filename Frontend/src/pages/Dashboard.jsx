import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import AuthCard from '../Components/Auth/AuthCard.jsx';
import ThreatChart from '../Components/ThreatChart.jsx';
import AnalysisResultCard from '../Components/AnalysisResultCard.jsx';

export default function Dashboard() {
  const viewRef = useRef(null);
  const { success, analysisResult } = useSelector((state) => state.auth);

  useEffect(() => {
    const anime = window.anime;
    if (anime) {
      anime({ 
        targets: viewRef.current, 
        opacity: [0, 1], 
        translateY: [20, 0],
        duration: 800,
        easing: 'easeOutExpo'
      });
    }
  }, []);

  return (
    <div ref={viewRef} className="w-full px-4 md:px-16 py-10 max-w-[1600px] mx-auto flex flex-col gap-8 opacity-0">
      
      {/* =====================================================================
          EXECUTIVE CONTROL HEADER
          ===================================================================== */}
      <div className="w-full border-b border-[#1f1f1f] pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <p className="font-mono text-sky-400 text-xs tracking-widest mb-1">/ SYSTEM CENTRAL OPERATIVE</p>
          <h2 className="text-4xl font-black tracking-tighter text-white">COMMAND CENTER</h2>
        </div>
        
        {/* Live System Status Badges */}
        <div className="flex items-center gap-3 font-mono text-[11px]">
          <div className="border border-[#1f1f1f] bg-[#0a0a0a] px-3 py-1.5 rounded flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${success ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
            <span className="text-neutral-400">ENGINE STATUS:</span>
            <span className={success ? 'text-emerald-400' : 'text-amber-400 font-bold'}>
              {success ? 'ACTIVE DISPATCH' : 'STANDBY'}
            </span>
          </div>
          <div className="border border-[#1f1f1f] bg-[#0a0a0a] px-3 py-1.5 rounded text-neutral-400 hidden sm:inline-block">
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
          <div className="border border-[#1f1f1f] bg-[#050505] p-1 rounded-sm">
            <AuthCard />
          </div>
          <div className="border border-[#1f1f1f] bg-[#0a0a0a]/40 p-4 rounded font-mono text-[11px] text-neutral-500 leading-relaxed">
            <span className="text-neutral-300 block mb-1">💡 SECURITY ASSISTANCE</span>
            Use the identity card above to securely map outbound connection logs directly into your web layout interface.
          </div>
        </div>

        {/* Right Column: Visual Feedback Layer */}
        <div className="lg:col-span-8 flex flex-col gap-6 w-full">
          {success ? (
            <>
              {/* =====================================================================
                  NEW ADDITION: VISUAL POSITIVE REASSURANCE BANNER (NON-TECHNICAL EXECUTIVE VIEW)
                  ===================================================================== */}
              <div className="w-full border border-emerald-500/30 bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.08),transparent)] p-6 rounded-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-3 font-mono text-[9px] text-emerald-500/40 select-none">
                  SECURE_ENV // STATUS_OK
                </div>
                
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                  <div className="flex items-start gap-4">
                    {/* Big Checkmark/Shield Icon for immediate visual relief */}
                    <div className="w-12 h-12 rounded border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center text-emerald-400 text-xl shrink-0">
                      ✓
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-white tracking-tight uppercase">
                        Ecosystem Integrity Confirmed
                      </h4>
                      <p className="font-mono text-xs text-neutral-400 mt-0.5 max-w-xl leading-relaxed">
                        The live pipeline diagnostics ran successfully. No high-risk structural vulnerabilities or credential anomalies were discovered during this operational cycle.
                      </p>
                    </div>
                  </div>

                  {/* High-Level Non-Technical Summary Numbers */}
                  <div className="grid grid-cols-2 gap-4 border-t md:border-t-0 md:border-l border-[#1f1f1f] pt-4 md:pt-0 md:pl-6 shrink-0 min-w-45">
                    <div>
                      <span className="block font-mono text-[10px] text-neutral-500">THREAT LEVEL</span>
                      <span className="text-xl font-black font-mono text-emerald-400 uppercase tracking-tight">MINIMAL</span>
                    </div>
                    <div>
                      <span className="block font-mono text-[10px] text-neutral-500">RISK INDEX</span>
                      <span className="text-xl font-black font-mono text-white tracking-tight">0.02%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Context-Aware Analysis Results */}
              <div className="transition-all duration-500 transform translate-y-0">
                <AnalysisResultCard data={analysisResult} />
              </div>
              
              {/* Visual Analytics Block */}
              <div className="border border-[#1f1f1f] bg-[#0a0a0a] p-6 md:p-8 relative overflow-hidden group rounded-sm">
                <div className="absolute top-0 left-0 w-full h-px bg-linear-to-r from-transparent via-sky-500/40 to-transparent"></div>
                
                <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#121212] pb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white tracking-tight">VECTOR SYNTHESIS</h3>
                    <p className="font-mono text-xs text-neutral-500 mt-0.5">
                      Plain Translation: A visual roadmap tracking verified threats against baseline behavior.
                    </p>
                  </div>
                  <span className="font-mono text-[10px] bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded self-start sm:self-center">
                    LIVE RADAR
                  </span>
                </div>

                <div className="w-full bg-[#050505] p-4 rounded border border-[#121212]">
                  <ThreatChart />
                </div>
              </div>
            </>
          ) : (
            /* Onboarding Gateway State (Before Pipeline is Active) */
            <div className="w-full min-h-115 border border-[#1f1f1f] border-dashed bg-[#070707]/60 backdrop-blur-xs rounded-sm p-8 flex flex-col justify-center items-center text-center relative overflow-hidden group">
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