import React, { useEffect, useRef, useState } from 'react';

export default function About() {
  const viewRef = useRef(null);
  const scrollRefs = useRef([]);
  const [activeStep, setActiveStep] = useState(1);

  const addToRefs = (el) => {
    if (el && !scrollRefs.current.includes(el)) {
      scrollRefs.current.push(el);
    }
  };

  useEffect(() => {
    const anime = window.anime;

    anime({
      targets: viewRef.current,
      opacity: [0, 1],
      duration: 500,
      easing: 'linear'
    });

    anime({
      targets: '.about-header',
      opacity: [0, 1],
      translateX: [-30, 0],
      duration: 1000,
      easing: 'easeOutExpo',
      delay: 200
    });

    anime({
      targets: '.matrix-card',
      opacity: [0, 1],
      translateY: [40, 0],
      scale: [0.95, 1],
      delay: anime.stagger(200, { start: 400 }),
      duration: 1200,
      easing: 'easeOutExpo'
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            anime({
              targets: entry.target,
              opacity: [0, 1],
              translateY: [30, 0],
              duration: 800,
              easing: 'easeOutExpo',
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    scrollRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={viewRef} className="w-full pb-32 opacity-0">
      
      {/* =====================================================================
          SECTION 01: ABOUT / PLATFORM (RE-ENGINEERED FOR UX)
          ===================================================================== */}
      <div className="w-full px-6 md:px-16 py-10 max-w-[1600px] mx-auto flex flex-col gap-8">
        <div className="about-header opacity-0 border-b border-[#1f1f1f] pb-6 mb-4">
          <p className="font-mono text-sky-400 text-sm tracking-widest mb-2">/ 03 SYSTEM INTELLIGENCE</p>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-white">ABOUT <span className="text-neutral-600">/</span> PLATFORM</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Card 1 - What is it? */}
          <div className="matrix-card opacity-0 relative overflow-hidden border border-[#1f1f1f] bg-[#0a0a0a] p-8 transition-all duration-500 hover:-translate-y-2 hover:border-sky-400 flex flex-col group min-h-95">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-stops))] from-sky-500/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
            <div className="relative z-10 flex flex-col h-full">
              <h3 className="text-2xl font-bold mb-4 text-white group-hover:text-sky-400 transition-colors">WHAT IS IT?</h3>
              <div className="w-12 h-1 bg-sky-400 mb-6 group-hover:w-full transition-all duration-700 ease-out"></div>
              
              <p className="font-mono text-sm text-neutral-300 mb-6 leading-relaxed">
                A centralized <span className="text-sky-400 font-bold">DevSecOps intelligence hub</span> that simplifies complex operations.
              </p>
              
              <div className="flex flex-col gap-3 font-mono text-xs text-neutral-400 mt-auto">
                <div className="flex items-start gap-2 border border-[#1f1f1f] bg-[#050505] p-2 rounded">
                  <span className="text-sky-400">⚡</span>
                  <div>Transforms raw CLI streams into 3D environments.</div>
                </div>
                <div className="flex items-start gap-2 border border-[#1f1f1f] bg-[#050505] p-2 rounded">
                  <span className="text-sky-400">📊</span>
                  <div>Maps network data into live interactive dashboards.</div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2 - Why was it created? */}
          <div className="matrix-card opacity-0 relative overflow-hidden border border-[#1f1f1f] bg-[#0a0a0a] p-8 transition-all duration-500 hover:-translate-y-2 hover:border-emerald-400 flex flex-col group min-h-95">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-stops))] from-emerald-500/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
            <div className="relative z-10 flex flex-col h-full">
              <h3 className="text-2xl font-bold mb-4 text-white group-hover:text-emerald-400 transition-colors">WHY WAS IT CREATED?</h3>
              <div className="w-12 h-1 bg-emerald-400 mb-6 group-hover:w-full transition-all duration-700 ease-out"></div>
              
              <p className="font-mono text-sm text-neutral-300 mb-4 leading-relaxed">
                To fight tool fragmentation and eliminate systemic alert fatigue across core engineering channels.
              </p>

              <div className="flex flex-col gap-2 mt-auto">
                <span className="font-mono text-[10px] text-neutral-500 tracking-wider">UNIFIED STREAM INGESTION:</span>
                <div className="flex flex-wrap gap-2 font-mono text-[11px]">
                  <span className="border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded">DNS LOOKUPS</span>
                  <span className="border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded">ML RISK SCORING</span>
                  <span className="border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded">OAUTH SECURITY LOGS</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3 - How does it work? */}
          <div className="matrix-card opacity-0 relative overflow-hidden border border-[#1f1f1f] bg-[#0a0a0a] p-8 transition-all duration-500 hover:-translate-y-2 hover:border-neutral-200 flex flex-col group min-h-95">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-stops))] from-gray-200/15 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
            <div className="relative z-10 flex flex-col h-full">
              <h3 className="text-2xl font-bold mb-4 text-white transition-colors">HOW DOES IT WORK?</h3>
              <div className="w-12 h-1 bg-neutral-200 mb-6 group-hover:w-full transition-all duration-700 ease-out"></div>
              
              <div className="flex flex-col gap-3 font-mono text-xs text-neutral-400 mt-auto w-full">
                <div className="flex items-center justify-between border-b border-[#1f1f1f] pb-2">
                  <span className="text-neutral-500">STEP 01</span>
                  <span className="text-white font-medium">OAUTH HANDSHAKE</span>
                </div>
                <div className="flex items-center justify-between border-b border-[#1f1f1f] pb-2">
                  <span className="text-neutral-500">STEP 02</span>
                  <span className="text-white font-medium">ASYNC GATEWAY STREAM</span>
                </div>
                <div className="flex items-center justify-between border-b border-[#1f1f1f] pb-2">
                  <span className="text-neutral-500">STEP 03</span>
                  <span className="text-white font-medium">BAYESIAN NLP PARSING</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">STEP 04</span>
                  <span className="text-neutral-200 font-medium">ISOLATED UI RENDER</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* =====================================================================
          SECTION 02: TECHNICAL MATRIX
          ===================================================================== */}
      <div ref={addToRefs} className="w-full px-6 md:px-16 py-16 max-w-[1600px] mx-auto opacity-0 mt-8">
        <div className="border-b border-[#1f1f1f] pb-6 mb-10">
          <p className="font-mono text-sky-400 text-sm tracking-widest mb-2">/ 03 ARCHITECTURE</p>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-white">TECHNICAL <span className="text-neutral-600">/</span> MATRIX</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Web Architecture */}
          <div className="border border-[#1f1f1f] bg-[#050505] p-8 md:p-12 hover:border-neutral-700 transition-colors">
            <div className="flex justify-between items-start mb-12">
              <h3 className="text-2xl font-bold text-white tracking-tight">FULL-STACK WEB ARCHITECTURE</h3>
              <span className="text-4xl font-black text-[#1a1a1a]">01</span>
            </div>
            
            <div className="flex flex-col gap-8">
              <div>
                <h4 className="font-mono text-white text-sm font-bold mb-2">REACT 19 CONTEXT PIPELINES</h4>
                <p className="font-mono text-xs text-neutral-500 uppercase leading-relaxed">Centralized global state management mapping isolated views without prop-drilling overhead.</p>
              </div>
              <div>
                <h4 className="font-mono text-white text-sm font-bold mb-2">FASTAPI ASYNC GATEWAYS</h4>
                <p className="font-mono text-xs text-neutral-500 uppercase leading-relaxed">High-performance asynchronous Python backend endpoints designed for concurrent telemetry intake.</p>
              </div>
              <div>
                <h4 className="font-mono text-white text-sm font-bold mb-2">GOOGLE OAUTH TOKEN EXCHANGES</h4>
                <p className="font-mono text-xs text-neutral-500 uppercase leading-relaxed">Implicit flow wrappers instantly capturing authentication payloads for immediate verification.</p>
              </div>
            </div>
          </div>

          {/* Security Core Engine */}
          <div className="border border-[#1f1f1f] bg-[#050505] p-8 md:p-12 hover:border-neutral-700 transition-colors">
            <div className="flex justify-between items-start mb-12">
              <h3 className="text-2xl font-bold text-white tracking-tight">SECURITY CORE ENGINE</h3>
              <span className="text-4xl font-black text-[#1a1a1a]">02</span>
            </div>
            
            <div className="flex flex-col gap-8">
              <div>
                <h4 className="font-mono text-emerald-400 text-sm font-bold mb-2">BAYESIAN VECTOR CLASSIFIERS</h4>
                <p className="font-mono text-xs text-neutral-500 uppercase leading-relaxed">TFIDFVectorizer algorithms structuring unstructured linguistic data for malicious intent scoring.</p>
              </div>
              <div>
                <h4 className="font-mono text-emerald-400 text-sm font-bold mb-2">ASYNC DNS SOCKET LOOKUPS</h4>
                <p className="font-mono text-xs text-neutral-500 uppercase leading-relaxed">Low-level system architecture probing MX records and SPF TXT fields in parallel.</p>
              </div>
              <div>
                <h4 className="font-mono text-emerald-400 text-sm font-bold mb-2">THREE.JS SPATIAL RENDERING</h4>
                <p className="font-mono text-xs text-neutral-500 uppercase leading-relaxed">Translating raw network complexity into interactive, WebGL-accelerated physical geometries.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          SECTION 03: STANDARD O.P.
          ===================================================================== */}
      <div ref={addToRefs} className="w-full px-6 md:px-16 py-16 max-w-[1600px] mx-auto opacity-0 mt-8">
        <div className="border-b border-[#1f1f1f] pb-6 mb-10">
          <p className="font-mono text-sky-400 text-sm tracking-widest mb-2">/ 04 OPERATIONS</p>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-white">STANDARD <span className="text-neutral-600">/</span> O.P.</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Sidebar Tabs */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <button 
              onClick={() => setActiveStep(1)}
              className={`text-left p-6 font-mono text-sm font-bold transition-all border ${activeStep === 1 ? 'border-sky-400 bg-sky-400 text-[#050505]' : 'border-[#1f1f1f] bg-[#050505] text-white hover:border-neutral-500'} flex justify-between items-center`}
            >
              STEP 01
              {activeStep === 1 && <span className="text-xs tracking-widest">ACTIVE</span>}
            </button>
            <button 
              onClick={() => setActiveStep(2)}
              className={`text-left p-6 font-mono text-sm font-bold transition-all border ${activeStep === 2 ? 'border-sky-400 bg-sky-400 text-[#050505]' : 'border-[#1f1f1f] bg-[#050505] text-white hover:border-neutral-500'} flex justify-between items-center`}
            >
              STEP 02
              {activeStep === 2 && <span className="text-xs tracking-widest">ACTIVE</span>}
            </button>
            <button 
              onClick={() => setActiveStep(3)}
              className={`text-left p-6 font-mono text-sm font-bold transition-all border ${activeStep === 3 ? 'border-sky-400 bg-sky-400 text-[#050505]' : 'border-[#1f1f1f] bg-[#050505] text-white hover:border-neutral-500'} flex justify-between items-center`}
            >
              STEP 03
              {activeStep === 3 && <span className="text-xs tracking-widest">ACTIVE</span>}
            </button>
          </div>

          {/* Terminal Window */}
          <div className="lg:col-span-8 border border-[#1f1f1f] bg-[#080808] p-8 md:p-12 flex flex-col relative overflow-hidden">
            <div className="absolute inset-0 z-0 opacity-[0.03] bg-[linear-gradient(rgba(255,255,255,1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,1)_1px,transparent_1px)] bg-size-[10px_10px]"></div>
            
            <div className="relative z-10 grow">
              <div className="font-mono text-sky-400 text-sm mb-6 uppercase tracking-wider">
                EXECUTION LAYER // ENVIRONMENT CONFIG
              </div>
              
              <p className="font-mono text-neutral-400 text-sm leading-relaxed uppercase mb-10 max-w-2xl">
                {activeStep === 1 && "Define the application boundary variables inside the isolated `.env` wrapper to link React to the FastAPI instances."}
                {activeStep === 2 && "Initialize the asynchronous node clusters to begin packet sniffing on configured ports before mapping telemetry."}
                {activeStep === 3 && "Deploy OAuth 2.0 intercepts across all outbound API routes to ensure stateless session validation is enforced."}
              </p>

              <div className="bg-[#050505] border border-[#1f1f1f] p-6 rounded-sm relative group">
                <button className="absolute top-4 right-4 border border-[#1f1f1f] px-3 py-1 text-xs font-mono text-neutral-500 hover:text-white hover:border-neutral-500 transition-all opacity-0 group-hover:opacity-100">
                  COPY
                </button>
                <pre className="font-mono text-sm text-emerald-400 overflow-x-auto">
                  {activeStep === 1 && `VITE_API_URL=http://localhost:8000\nVITE_GOOGLE_CLIENT_ID=YOUR_CLIENT_ID_HERE`}
                  {activeStep === 2 && `npm run matrix-start --force\nuvicorn app.main:app --reload --port 8000`}
                  {activeStep === 3 && `import { SecureRoute } from '@xizt/auth';\n<SecureRoute socket={liveNode} />`}
                </pre>
              </div>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}