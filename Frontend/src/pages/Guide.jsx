import React, { useState, useEffect } from 'react';

export default function Guide() {
  const [activeTab, setActiveTab] = useState(1);
  const [simulatedStatus, setSimulatedStatus] = useState('secure'); // Toggle between response types for training

  useEffect(() => {
    const anime = window.anime;
    if (anime) {
      anime({
        targets: '.guide-content-panel',
        opacity: [0, 1],
        translateY: [12, 0],
        duration: 500,
        easing: 'easeOutCubic'
      });
    }
  }, [activeTab, simulatedStatus]);

  const steps = [
    { 
      id: 1, 
      title: "AUTHENTICATE", 
      subtitle: "IDENTITY VERIFICATION", 
      content: "Initiate your secure OAuth handshake on the landing gateway. This securely maps your user profile permissions into our downstream threat evaluation pipelines.",
      tip: "Look for the button to transition into 'ACCESS GRANTED' status with a responsive layout shift.",
      log: "> INITIALIZING BEARER DATA GATEWAY...\n> SECURITY HANDSHAKE: VERIFIED\n> ACCESS PRIVILEGES: ENFORCED [TOKEN SECURE]" 
    },
    { 
      id: 2, 
      title: "NAVIGATE CONSOLE", 
      subtitle: "COMMAND CENTRAL INTERFACE", 
      content: "Once inside the central hub, the layout divides into an operative telemetry stream and control widgets. This panel acts as your primary terminal dashboard for running system audits.",
      tip: "The right-hand matrix maps real-time data queues as soon as an active stream connection registers.",
      log: "> PATH ROUTING: /dashboard [ACTIVE]\n> TELEMETRY INTERFACE: BOUND\n> SYSTEM STATE: STANDBY // READY FOR AUDIT" 
    },
    { 
      id: 3, 
      title: "READ TELEMETRY", 
      subtitle: "DECIPHERING SYSTEM RESPONSES", 
      content: "Analyze metrics like Linguistic Risk, MX Weights, SPF configurations, and DMARC parameters. The platform splits signatures into two explicit layout modes to make verification foolproof.",
      tip: "Toggle the interactive simulated responses below to see exactly how the dashboard changes color codes based on threat levels.",
      log: "{\n  \"pipeline_verdict\": \"ANALYSIS_COMPLETE\",\n  \"integrity_index\": \"OPTIMAL\",\n  \"threat_level\": \"MINIMAL\"\n}" 
    }
  ];

  return (
    <div className="w-full px-4 md:px-16 py-10 max-w-[1600px] mx-auto flex flex-col gap-8 bg-[#050505]/60 backdrop-blur-md mt-4 rounded-sm border border-[#1f1f1f] overflow-hidden">
      
      {/* HEADER LOGIC */}
      <div className="border-b border-[#1f1f1f] pb-6">
        <p className="font-mono text-sky-400 text-xs tracking-widest mb-1">/ 04 OPERATIONS MATRIX</p>
        <h2 className="text-4xl font-black tracking-tighter text-white">INTERACTIVE USER MANUAL</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: NAVIGATION STEPS */}
        <div className="lg:col-span-4 flex flex-col gap-3 relative">
          <div className="absolute left-6 top-8 bottom-8 w-px bg-[#151515] hidden lg:block z-0" />
          
          {steps.map((step) => (
            <button
              key={step.id}
              onClick={() => setActiveTab(step.id)}
              className={`relative z-10 border p-5 text-left transition-all duration-300 flex justify-between items-center rounded-sm cursor-pointer group ${
                activeTab === step.id 
                  ? 'bg-sky-500/5 border-sky-500/50 shadow-[0_0_15px_rgba(56,189,248,0.05)]' 
                  : 'bg-[#080808] border-[#151515] hover:border-neutral-700'
              }`}
            >
              <div className="flex flex-col relative z-10">
                <span className={`font-mono text-[10px] tracking-wider ${activeTab === step.id ? 'text-sky-400' : 'text-neutral-500'}`}>
                  PHASE 0{step.id}
                </span>
                <span className={`text-base font-bold tracking-tight mt-0.5 ${activeTab === step.id ? 'text-white' : 'text-neutral-300'}`}>
                  {step.title}
                </span>
              </div>
              <div className={`w-2 h-2 rounded-full transition-all duration-300 ${activeTab === step.id ? 'bg-sky-400 scale-125' : 'bg-neutral-800'}`} />
            </button>
          ))}

          {/* Quick Info Block */}
          <div className="border border-[#1f1f1f] bg-[#0a0a0a]/40 p-4 rounded-sm font-mono text-[11px] text-neutral-500 mt-4 leading-relaxed">
            <span className="text-neutral-300 block mb-1">💡 QUICK REFERENCE</span>
            The system transitions automatically. Use this guide to train operators on scanning visual UI variations across deployment layers.
          </div>
        </div>

        {/* RIGHT COLUMN: REFINED CONTENT VIEWPORT */}
        <div className="lg:col-span-8 border border-[#1f1f1f] bg-[#0a0a0a] p-6 md:p-8 relative flex flex-col min-h-130 rounded-sm">
          <div className="guide-content-panel flex flex-col h-full opacity-0">
            
            {/* Context Heading */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#151515] pb-5 mb-6">
              <div className="flex items-center gap-4">
                <div className="w-9 h-9 flex items-center justify-center bg-sky-500/10 text-sky-400 font-bold font-mono border border-sky-500/20 rounded-sm">
                  0{activeTab}
                </div>
                <div>
                  <div className="font-mono text-neutral-500 text-[10px] tracking-widest uppercase">CURRENT INTERACTION RULE</div>
                  <h4 className="text-lg font-bold text-white tracking-tight">{steps[activeTab - 1].subtitle}</h4>
                </div>
              </div>
              <span className="font-mono text-[10px] bg-[#121212] text-neutral-400 border border-[#222] px-2.5 py-1 rounded-sm self-start sm:self-center">
                MANUAL_REF_V1
              </span>
            </div>

            {/* Instruction Body */}
            <div className="space-y-4 mb-8">
              <p className="text-neutral-300 text-sm md:text-base leading-relaxed">
                {steps[activeTab - 1].content}
              </p>
              <div className="bg-[#070707] border-l-2 border-sky-500/50 p-3 text-xs text-neutral-400 font-mono leading-relaxed">
                <span className="text-sky-400 font-bold">VISUAL HIT:</span> {steps[activeTab - 1].tip}
              </div>
            </div>

            {/* SPECIAL LAYER FOR STEP 3: DECODER INTERFACE */}
            {activeTab === 3 && (
              <div className="mb-8 border border-[#1f1f1f] bg-[#070707] p-5 rounded-sm">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#1a1a1a] pb-4 mb-4">
                  <div>
                    <h5 className="text-xs font-bold text-white uppercase tracking-wider">Interactive Signal Decoder</h5>
                    <p className="text-[11px] text-neutral-500 font-mono mt-0.5">Toggle to simulate response variations across dashboards.</p>
                  </div>
                  
                  {/* Selector Switch */}
                  <div className="flex items-center bg-[#050505] border border-[#1f1f1f] p-0.5 rounded font-mono text-[10px]">
                    <button 
                      onClick={() => setSimulatedStatus('secure')}
                      className={`px-3 py-1.5 rounded-xs transition-all uppercase cursor-pointer ${simulatedStatus === 'secure' ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20' : 'text-neutral-500 hover:text-neutral-300'}`}
                    >
                      ✓ Positive State
                    </button>
                    <button 
                      onClick={() => setSimulatedStatus('anomaly')}
                      className={`px-3 py-1.5 rounded-xs transition-all uppercase cursor-pointer ${simulatedStatus === 'anomaly' ? 'bg-rose-500/10 text-rose-400 font-bold border border-rose-500/20' : 'text-neutral-500 hover:text-neutral-300'}`}
                    >
                      ⚠ Anomaly State
                    </button>
                  </div>
                </div>

                {/* Conditional Signal Readout Box */}
                {simulatedStatus === 'secure' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                    <div className="sm:col-span-4 flex items-center gap-3 bg-emerald-500/5 border border-emerald-500/20 p-3 rounded-sm">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></div>
                      <div>
                        <div className="font-mono text-[10px] text-neutral-500">SYSTEM VERDICT</div>
                        <div className="text-xs font-bold text-emerald-400 font-mono">INTEGRITY_SAFE</div>
                      </div>
                    </div>
                    <p className="sm:col-span-8 text-xs text-neutral-400 leading-relaxed font-mono">
                      <span className="text-emerald-400 font-bold">What it means:</span> DNS authentication keys match perfectly, email routing flows are uncompromised, and threat metrics are hovering under <span className="text-white border-b border-[#333]">0.02% risk threshold</span>.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                    <div className="sm:col-span-4 flex items-center gap-3 bg-rose-500/5 border border-rose-500/20 p-3 rounded-sm">
                      <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shrink-0"></div>
                      <div>
                        <div className="font-mono text-[10px] text-neutral-500">SYSTEM VERDICT</div>
                        <div className="text-xs font-bold text-rose-400 font-mono">ANOMALY_DETECTED</div>
                      </div>
                    </div>
                    <p className="sm:col-span-8 text-xs text-neutral-400 leading-relaxed font-mono">
                      <span className="text-rose-400 font-bold">What it means:</span> Missing or misconfigured DMARC/SPF layers flagged. Linguistic anomalies detected in payload processing vectors requiring engineering evaluation.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* SIMULATED SYSTEM OUTPUT CONTAINER */}
            <div className="mt-auto border border-[#1f1f1f] bg-[#050505] p-5 rounded-sm relative">
              <div className="absolute top-0 left-0 w-full h-px bg-linear-to-r from-sky-500/30 via-transparent to-transparent" />
              <div className="flex justify-between items-center mb-3">
                <span className="font-mono text-[10px] text-neutral-500 tracking-wider">SYSTEM SIMULATION ENVIRONMENT</span>
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.5)]"></span>
              </div>
              
              <pre className={`font-mono text-xs md:text-sm whitespace-pre-wrap transition-colors duration-300 ${
                activeTab === 3 
                  ? simulatedStatus === 'secure' ? 'text-emerald-400' : 'text-rose-400'
                  : 'text-neutral-400'
              }`}>
                {activeTab === 3 
                  ? simulatedStatus === 'secure' 
                    ? steps[2].log 
                    : `{\n  "pipeline_verdict": "ANOMALY_TRIGGERED",\n  "integrity_index": "CRITICAL_MISMATCH",\n  "threat_level": "ELEVATED_ACTION_REQUIRED"\n}`
                  : steps[activeTab - 1].log
                }
              </pre>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}