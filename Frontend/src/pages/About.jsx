import React, { useEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import { Copy, Check } from 'lucide-react';

const SOP_STEPS = {
  1: {
    label: 'ENVIRONMENT CONFIG // .ENV',
    description:
      'Define the frontend environment variables inside Frontend/.env to bind Google OAuth and the FastAPI gateway URL.',
    code: `VITE_API_BASE_URL=http://127.0.0.1:8000\nVITE_GOOGLE_CLIENT_ID=YOUR_CLIENT_ID_HERE`,
  },
  2: {
    label: 'LOCAL SERVICES // BACKEND & UI',
    description:
      'Start the FastAPI telemetry gateway and the Vite React development server in separate terminals.',
    code: `# Terminal 1 (Backend)\ncd Backend && uvicorn main:app --reload --port 8000\n\n# Terminal 2 (Frontend)\ncd Frontend && npm run dev`,
  },
  3: {
    label: 'OAUTH2 PIPELINE // LIVE DISPATCH',
    description:
      'Acquire a scoped read-only Google OAuth token via @react-oauth/google and dispatch it to POST /api/analyze-live.',
    code: `POST /api/analyze-live\nContent-Type: application/json\n\n{\n  "token": "<GOOGLE_OAUTH_ACCESS_TOKEN>"\n}`,
  },
};

export default function About() {
  const viewRef = useRef(null);
  const scrollRefs = useRef([]);
  const [activeStep, setActiveStep] = useState(1);
  const [copied, setCopied] = useState(false);

  const addToRefs = (el) => {
    if (el && !scrollRefs.current.includes(el)) {
      scrollRefs.current.push(el);
    }
  };

  useEffect(() => {
    setCopied(false);
  }, [activeStep]);

  const handleCopyCode = async () => {
    const snippet = SOP_STEPS[activeStep]?.code || '';
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  useEffect(() => {
    const animations = [];

    if (viewRef.current) {
      animations.push(
        animate(viewRef.current, {
          opacity: [0, 1],
          duration: 500,
          ease: 'linear',
        })
      );
    }

    animations.push(
      animate('.about-header', {
        opacity: [0, 1],
        translateX: [-30, 0],
        duration: 1000,
        ease: 'outExpo',
        delay: 200,
      })
    );

    animations.push(
      animate('.matrix-card', {
        opacity: [0, 1],
        translateY: [40, 0],
        scale: [0.95, 1],
        delay: stagger(200, { start: 400 }),
        duration: 1200,
        ease: 'outExpo',
      })
    );

    const targets = scrollRefs.current.filter(Boolean);
    if (!('IntersectionObserver' in window) || targets.length === 0) {
      return () => animations.forEach((a) => a.revert?.());
    }

    targets.forEach((el) => {
      el.style.opacity = '0';
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animations.push(
              animate(entry.target, {
                opacity: [0, 1],
                translateY: [30, 0],
                duration: 800,
                ease: 'outExpo',
              })
            );
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    targets.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      animations.forEach((a) => a.revert?.());
      targets.forEach((el) => {
        el.style.opacity = '';
      });
    };
  }, []);

  return (
    <div ref={viewRef} className="w-full pb-24">
      {/* =====================================================================
          SECTION 01: ABOUT / PLATFORM
          ===================================================================== */}
      <div className="w-full px-2 md:px-8 py-8 max-w-[1600px] mx-auto flex flex-col gap-8">
        <div className="about-header border-b border-[#1f1f1f] pb-6 mb-2">
          <p className="font-mono text-sky-400 text-xs tracking-widest mb-2 uppercase">/ 03 System Intelligence</p>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white">
            ABOUT <span className="text-neutral-600">/</span> PLATFORM
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="matrix-card relative overflow-hidden border border-[#1f1f1f] bg-[#0a0a0a] rounded-xl p-8 transition-all duration-500 hover:-translate-y-1.5 hover:border-sky-400 flex flex-col group min-h-88">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-stops))] from-sky-500/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            <div className="relative z-10 flex flex-col h-full">
              <h3 className="text-2xl font-bold mb-4 text-white group-hover:text-sky-400 transition-colors">WHAT IS IT?</h3>
              <div className="w-12 h-1 bg-sky-400 mb-6 group-hover:w-full transition-all duration-700 ease-out" />
              <p className="font-mono text-sm text-neutral-300 mb-6 leading-relaxed">
                A decoupled <span className="text-sky-400 font-bold">email threat-intelligence hub</span> combining NLP classification with live DNS authentication audits.
              </p>
              <div className="flex flex-col gap-3 font-mono text-xs text-neutral-400 mt-auto">
                <div className="flex items-start gap-2.5 border border-[#1f1f1f] bg-[#050505] p-3 rounded-lg">
                  <span className="text-sky-400">⚡</span>
                  <div>Decodes Gmail headers, MIME bodies, and sender auth verdicts.</div>
                </div>
                <div className="flex items-start gap-2.5 border border-[#1f1f1f] bg-[#050505] p-3 rounded-lg">
                  <span className="text-sky-400">📊</span>
                  <div>Maps MX, SPF, DMARC, and DKIM signals into interactive charts.</div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="matrix-card relative overflow-hidden border border-[#1f1f1f] bg-[#0a0a0a] rounded-xl p-8 transition-all duration-500 hover:-translate-y-1.5 hover:border-emerald-400 flex flex-col group min-h-88">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-stops))] from-emerald-500/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            <div className="relative z-10 flex flex-col h-full">
              <h3 className="text-2xl font-bold mb-4 text-white group-hover:text-emerald-400 transition-colors">WHY WAS IT CREATED?</h3>
              <div className="w-12 h-1 bg-emerald-400 mb-6 group-hover:w-full transition-all duration-700 ease-out" />
              <p className="font-mono text-sm text-neutral-300 mb-4 leading-relaxed">
                SMTP lacks built-in sender authentication, leaving users vulnerable to domain spoofing and social-engineering payloads.
              </p>
              <div className="flex flex-col gap-2 mt-auto">
                <span className="font-mono text-[10px] text-neutral-500 tracking-wider uppercase">Unified Inspection Layers:</span>
                <div className="flex flex-wrap gap-2 font-mono text-[11px]">
                  <span className="border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-md">DNS LOOKUPS</span>
                  <span className="border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-md">TF-IDF + NB SCORING</span>
                  <span className="border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-md">READ-ONLY OAUTH</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3 */}
          <div className="matrix-card relative overflow-hidden border border-[#1f1f1f] bg-[#0a0a0a] rounded-xl p-8 transition-all duration-500 hover:-translate-y-1.5 hover:border-neutral-300 flex flex-col group min-h-88">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-stops))] from-gray-200/15 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            <div className="relative z-10 flex flex-col h-full">
              <h3 className="text-2xl font-bold mb-4 text-white transition-colors">HOW DOES IT WORK?</h3>
              <div className="w-12 h-1 bg-neutral-200 mb-6 group-hover:w-full transition-all duration-700 ease-out" />
              <div className="flex flex-col gap-3 font-mono text-xs text-neutral-400 mt-auto w-full">
                <div className="flex items-center justify-between border-b border-[#1f1f1f] pb-2.5">
                  <span className="text-neutral-500">STEP 01</span>
                  <span className="text-white font-medium">OAUTH2 HANDSHAKE</span>
                </div>
                <div className="flex items-center justify-between border-b border-[#1f1f1f] pb-2.5">
                  <span className="text-neutral-500">STEP 02</span>
                  <span className="text-white font-medium">GMAIL INBOX EXTRACTION</span>
                </div>
                <div className="flex items-center justify-between border-b border-[#1f1f1f] pb-2.5">
                  <span className="text-neutral-500">STEP 03</span>
                  <span className="text-white font-medium">NAIVE BAYES &amp; DNS PROBE</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">STEP 04</span>
                  <span className="text-emerald-400 font-medium">DASHBOARD TELEMETRY</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          SECTION 02: TECHNICAL MATRIX
          ===================================================================== */}
      <div ref={addToRefs} className="w-full px-2 md:px-8 py-12 max-w-[1600px] mx-auto mt-6">
        <div className="border-b border-[#1f1f1f] pb-6 mb-8">
          <p className="font-mono text-sky-400 text-xs tracking-widest mb-2 uppercase">/ 03 Architecture</p>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white">
            TECHNICAL <span className="text-neutral-600">/</span> MATRIX
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="border border-[#1f1f1f] bg-[#070707] rounded-xl p-8 md:p-10 hover:border-neutral-700 transition-colors">
            <div className="flex justify-between items-start mb-10">
              <h3 className="text-2xl font-bold text-white tracking-tight">FULL-STACK WEB ARCHITECTURE</h3>
              <span className="text-4xl font-black text-[#1a1a1a]">01</span>
            </div>

            <div className="flex flex-col gap-7">
              <div>
                <h4 className="font-mono text-white text-sm font-bold mb-1.5">REACT 18 + REDUX TOOLKIT</h4>
                <p className="font-mono text-xs text-neutral-400 leading-relaxed">
                  Centralized Redux state pipelines coordinating transient OAuth tokens, async API calls, and multi-view dashboard rendering.
                </p>
              </div>
              <div>
                <h4 className="font-mono text-white text-sm font-bold mb-1.5">FASTAPI WORKER GATEWAY</h4>
                <p className="font-mono text-xs text-neutral-400 leading-relaxed">
                  Non-blocking FastAPI gateway offloading Gmail REST requests and DNS socket queries cleanly via worker threads.
                </p>
              </div>
              <div>
                <h4 className="font-mono text-white text-sm font-bold mb-1.5">GOOGLE OAUTH 2.0 SCOPED TOKENS</h4>
                <p className="font-mono text-xs text-neutral-400 leading-relaxed">
                  Transient read-only access tokens (gmail.readonly) inspected in memory without storing passwords or mailbox data.
                </p>
              </div>
            </div>
          </div>

          <div className="border border-[#1f1f1f] bg-[#070707] rounded-xl p-8 md:p-10 hover:border-neutral-700 transition-colors">
            <div className="flex justify-between items-start mb-10">
              <h3 className="text-2xl font-bold text-white tracking-tight">SECURITY CORE ENGINE</h3>
              <span className="text-4xl font-black text-[#1a1a1a]">02</span>
            </div>

            <div className="flex flex-col gap-7">
              <div>
                <h4 className="font-mono text-emerald-400 text-sm font-bold mb-1.5">TF-IDF + MULTINOMIAL NAIVE BAYES</h4>
                <p className="font-mono text-xs text-neutral-400 leading-relaxed">
                  Scikit-Learn TfidfVectorizer and MultinomialNB classifier combined with URL/header phishing heuristics.
                </p>
              </div>
              <div>
                <h4 className="font-mono text-emerald-400 text-sm font-bold mb-1.5">DNSPYTHON INFRASTRUCTURE PROBES</h4>
                <p className="font-mono text-xs text-neutral-400 leading-relaxed">
                  Probes MX, multi-chunk SPF TXT, and _dmarc TXT policies while distinguishing missing records from resolver timeouts.
                </p>
              </div>
              <div>
                <h4 className="font-mono text-emerald-400 text-sm font-bold mb-1.5">THREE.JS &amp; CHART.JS TELEMETRY</h4>
                <p className="font-mono text-xs text-neutral-400 leading-relaxed">
                  WebGL 3D network visuals and normalized Chart.js v4 radar telemetry for instant security posture triage.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          SECTION 03: STANDARD O.P.
          ===================================================================== */}
      <div ref={addToRefs} className="w-full px-2 md:px-8 py-12 max-w-[1600px] mx-auto mt-6">
        <div className="border-b border-[#1f1f1f] pb-6 mb-8">
          <p className="font-mono text-sky-400 text-xs tracking-widest mb-2 uppercase">/ 04 Operations</p>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white">
            STANDARD <span className="text-neutral-600">/</span> O.P.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 flex flex-col gap-3">
            {[1, 2, 3].map((stepNum) => (
              <button
                key={stepNum}
                type="button"
                onClick={() => setActiveStep(stepNum)}
                className={`text-left p-5 rounded-xl font-mono text-sm font-bold transition-all border cursor-pointer flex justify-between items-center ${
                  activeStep === stepNum
                    ? 'border-sky-400 bg-sky-400 text-[#050505]'
                    : 'border-[#1f1f1f] bg-[#070707] text-white hover:border-neutral-600'
                }`}
              >
                <span>STEP 0{stepNum}</span>
                {activeStep === stepNum && <span className="text-xs tracking-widest">ACTIVE</span>}
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 border border-[#1f1f1f] bg-[#080808] rounded-xl p-6 md:p-10 flex flex-col relative overflow-hidden">
            <div className="absolute inset-0 z-0 opacity-[0.03] bg-[linear-gradient(rgba(255,255,255,1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,1)_1px,transparent_1px)] bg-size-[10px_10px]" />

            <div className="relative z-10 grow">
              <div className="font-mono text-sky-400 text-xs mb-4 uppercase tracking-wider">
                {SOP_STEPS[activeStep].label}
              </div>

              <p className="font-mono text-neutral-300 text-sm leading-relaxed mb-8 max-w-2xl">
                {SOP_STEPS[activeStep].description}
              </p>

              <div className="bg-[#050505] border border-[#1f1f1f] rounded-lg p-5 relative group">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="absolute top-3.5 right-3.5 border border-[#242424] bg-[#0a0a0a] rounded-md px-3 py-1.5 text-[11px] font-mono text-neutral-300 hover:text-white hover:border-sky-400/60 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'COPIED' : 'COPY'}
                </button>
                <pre className="font-mono text-xs md:text-sm text-emerald-400 overflow-x-auto pr-20">
                  {SOP_STEPS[activeStep].code}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
