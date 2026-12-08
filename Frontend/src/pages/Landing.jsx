import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useGoogleLogin } from '@react-oauth/google';
import { useDispatch, useSelector } from 'react-redux';
import { animate, stagger } from 'animejs';
import {
  ShieldCheck,
  ArrowRight,
  KeyRound,
  Globe,
  Cpu,
  Mail,
  FileSearch,
  ShieldAlert,
  X,
} from 'lucide-react';
import { HubSkeleton } from '../Components/Skeletons.jsx';
import PipelineServices from '../services/authServices.js';
import {
  setTokenSuccess,
  setAuthFailure,
  executeLivePipeline,
} from '../store/authSlice.js';

const NetworkHub = lazy(() => import('../Components/NetworkHub.jsx'));

const PIPELINE_STAGES = [
  {
    id: 'oauth',
    label: 'GMAIL OAUTH',
    sub: 'gmail.readonly',
    icon: KeyRound,
    tone: 'sky',
    inspect: 'Acquires transient read-only Google OAuth token in browser memory — zero password exposure.',
  },
  {
    id: 'parser',
    label: 'HEADER & LINK PARSER',
    sub: 'MIME + URIs',
    icon: Mail,
    tone: 'sky',
    inspect: 'Extracts From, Reply-To, Return-Path, DKIM presence, anchor href mismatches, and attachment names.',
  },
  {
    id: 'dns',
    label: 'DNS / SPF / DMARC',
    sub: 'Live Resolver',
    icon: Globe,
    tone: 'emerald',
    inspect: 'Queries live MX, multi-chunk SPF TXT (-all/~all/+all), and _dmarc enforcement policies (reject/quarantine/none).',
  },
  {
    id: 'score',
    label: 'RISK SCORE',
    sub: '0–100% Index',
    icon: ShieldAlert,
    tone: 'emerald',
    inspect: 'Combines TF-IDF + Multinomial Naive Bayes probability with DNS gaps into an instant threat posture.',
  },
];

const POLICY_COPY = {
  privacy: {
    title: 'Zero-Storage Privacy Policy',
    body: 'MailSentry requests transient read-only access (gmail.readonly) to inspect inbox headers and message text in memory. Access tokens and email payloads are never persisted to a database or written to disk.',
  },
  terms: {
    title: 'Operational Terms & Scope',
    body: 'MailSentry provides automated Naive Bayes NLP, heuristic link inspection, and public DNS (MX, SPF, DMARC) telemetry for triage. Always verify sensitive requests through out-of-band channels.',
  },
};

export default function Landing() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, success } = useSelector((state) => state.auth);
  const heroRef = useRef(null);
  const pendingRedirectRef = useRef(false);
  const [activeStage, setActiveStage] = useState(PIPELINE_STAGES[0]);
  const [apiStatus, setApiStatus] = useState('checking');
  const [policyModal, setPolicyModal] = useState(null);

  useEffect(() => {
    if (success && pendingRedirectRef.current) {
      pendingRedirectRef.current = false;
      const timer = setTimeout(() => navigate('/dashboard'), 700);
      return () => clearTimeout(timer);
    }
  }, [success, navigate]);

  useEffect(() => {
    let active = true;
    PipelineServices.checkHealth()
      .then((res) => {
        if (active) setApiStatus(res?.status === 'ONLINE' ? 'online' : 'standby');
      })
      .catch(() => {
        if (active) setApiStatus('standby');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const anims = [];
    if (heroRef.current) {
      anims.push(
        animate(heroRef.current, {
          opacity: [0, 1],
          translateY: [14, 0],
          duration: 850,
          ease: 'outQuad',
        })
      );
    }
    anims.push(
      animate('.cap-card', {
        opacity: [0, 1],
        translateY: [24, 0],
        delay: stagger(110, { start: 180 }),
        duration: 750,
        ease: 'outExpo',
      })
    );
    return () => anims.forEach((a) => a?.revert?.());
  }, []);

  const login = useGoogleLogin({
    onSuccess: (res) => {
      pendingRedirectRef.current = true;
      dispatch(setTokenSuccess(res.access_token));
      dispatch(executeLivePipeline(res.access_token));
    },
    onError: (err) => {
      pendingRedirectRef.current = false;
      dispatch(
        setAuthFailure(`OAuth verification rejected: ${err.error_description || 'Cancelled'}`)
      );
    },
    scope: 'https://www.googleapis.com/auth/gmail.readonly',
  });

  return (
    <div className="w-full flex flex-col gap-16 md:gap-20 pb-0 overflow-hidden">
      {/* =====================================================================
          HERO (12-COL SPLIT: 7 LEFT / 5 RIGHT)
          ===================================================================== */}
      <section
        ref={heroRef}
        className="w-full min-h-[calc(100vh-148px)] grid grid-cols-1 lg:grid-cols-12 items-center gap-6 pt-4 lg:pt-0"
      >
        {/* Left: 7 cols */}
        <div className="lg:col-span-7 z-10 flex flex-col justify-center text-left py-4 lg:pr-6">
          <div className="font-mono text-sky-400 text-xs mb-5 tracking-widest border border-sky-400/40 rounded-md px-3.5 py-1.5 inline-block w-max bg-sky-400/5 backdrop-blur-sm uppercase">
            / 01 ZERO-TRUST EMAIL TELEMETRY
          </div>

          <h1 className="text-4xl sm:text-6xl xl:text-[4.6rem] font-black tracking-tighter leading-[0.95] mb-6 text-white">
            DECOUPLED <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-sky-400 via-neutral-100 to-emerald-400">
              SECURITY
            </span>{' '}
            <br />
            INTELLIGENCE HUB
          </h1>

          {/* 3 Compact Visual Icon-Pills */}
          <div className="flex flex-wrap gap-2.5 mb-8 font-mono text-xs">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#1f1f1f] bg-[#0a0a0a]/90 text-neutral-200">
              <KeyRound className="w-3.5 h-3.5 text-sky-400" />
              1-Click OAuth
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#1f1f1f] bg-[#0a0a0a]/90 text-neutral-200">
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              4-Layer DNS Audit
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#1f1f1f] bg-[#0a0a0a]/90 text-neutral-200">
              <Cpu className="w-3.5 h-3.5 text-sky-400" />
              NLP Threat Scoring
            </span>
          </div>

          {/* 2 CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full max-w-lg">
            <button
              type="button"
              onClick={() => login()}
              disabled={loading}
              className="flex-1 rounded-xl border border-sky-400/70 bg-sky-400/15 text-white font-bold text-xs sm:text-sm tracking-widest py-4 px-6 hover:bg-sky-400 hover:text-[#050505] transition-all duration-300 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 uppercase"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>
                {loading
                  ? 'Scanning Latest Email...'
                  : success
                  ? 'Access Granted — Redirecting'
                  : 'Authenticate System'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="rounded-xl border border-[#1f1f1f] bg-[#0a0a0a]/90 text-neutral-300 hover:text-white hover:border-sky-400/50 font-mono text-xs tracking-widest py-4 px-5 transition-all cursor-pointer flex items-center justify-center gap-2 uppercase"
            >
              <span>Open Console</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: 5 cols Lazy 3D NetworkHub */}
        <div className="lg:col-span-5 w-full h-[42vh] sm:h-[50vh] lg:h-[68vh] relative flex items-center justify-center">
          <Suspense fallback={<HubSkeleton />}>
            <NetworkHub />
          </Suspense>
        </div>
      </section>

      {/* =====================================================================
          INTERACTIVE 4-NODE VISUAL PIPELINE STRIP
          ===================================================================== */}
      <section className="cyber-border bg-[#0a0a0a]/90 backdrop-blur-md rounded-xl p-6 md:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#181818] pb-4">
          <div className="flex items-center gap-2.5">
            <FileSearch className="w-4 h-4 text-sky-400" />
            <h2 className="font-mono text-xs font-bold tracking-widest text-white uppercase">
              Interactive Telemetry Pipeline
            </h2>
          </div>
          <span className="font-mono text-[10px] text-neutral-500 uppercase">
            Hover or click any stage to inspect check scope
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 relative">
          {PIPELINE_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isSelected = activeStage.id === stage.id;
            const accent = stage.tone === 'emerald' ? 'border-emerald-400/60 bg-emerald-400/10' : 'border-sky-400/60 bg-sky-400/10';
            return (
              <button
                key={stage.id}
                type="button"
                onMouseEnter={() => setActiveStage(stage)}
                onFocus={() => setActiveStage(stage)}
                onClick={() => setActiveStage(stage)}
                className={`text-left rounded-xl p-4 border transition-all cursor-pointer relative ${
                  isSelected
                    ? accent
                    : 'border-[#181818] bg-[#050505] hover:border-neutral-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[10px] text-neutral-500">0{idx + 1}</span>
                  <Icon
                    className={`w-4 h-4 ${
                      stage.tone === 'emerald' ? 'text-emerald-400' : 'text-sky-400'
                    }`}
                  />
                </div>
                <div className="font-mono text-xs font-bold text-white tracking-wide">
                  {stage.label}
                </div>
                <div className="font-mono text-[10px] text-neutral-500 mt-0.5">{stage.sub}</div>
              </button>
            );
          })}
        </div>

        <div className="border border-[#181818] bg-[#050505] rounded-lg px-4 py-3 font-mono text-xs text-neutral-300 flex items-center gap-3">
          <span className="text-sky-400 font-bold shrink-0 uppercase">
            [{activeStage.label}]
          </span>
          <span>{activeStage.inspect}</span>
        </div>
      </section>

      {/* =====================================================================
          3 CAPABILITY CARDS WITH SVG MINI-DIAGRAMS
          ===================================================================== */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* MOD//01 */}
        <div className="cap-card cyber-border bg-[#0a0a0a]/90 backdrop-blur-md rounded-xl p-6 hover:border-sky-400/60 transition-all flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-xs text-sky-400">MOD//01</span>
              <span className="font-mono text-[10px] text-neutral-500">NLP ENGINE</span>
            </div>
            <h3 className="text-xl font-black tracking-tight text-white">BAYESIAN MAPPING</h3>
            <p className="font-mono text-xs text-neutral-400 mt-2">
              TF-IDF + MultinomialNB + 19 URL &amp; spoofing heuristics.
            </p>
          </div>

          {/* SVG Bayesian Curve Mini-Diagram */}
          <div className="border border-[#181818] bg-[#050505] rounded-lg p-3">
            <svg viewBox="0 0 220 70" className="w-full h-16">
              <defs>
                <linearGradient id="bayesianFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                </linearGradient>
              </defs>
              <line x1="10" y1="60" x2="210" y2="60" stroke="#1f1f1f" strokeWidth="1" />
              <path
                d="M 10 60 C 45 58, 65 14, 105 14 C 145 14, 165 56, 210 58 L 210 60 Z"
                fill="url(#bayesianFill)"
              />
              <path
                d="M 10 60 C 45 58, 65 14, 105 14 C 145 14, 165 56, 210 58"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2"
              />
              <circle cx="105" cy="14" r="3.5" fill="#34d399" />
            </svg>
          </div>
        </div>

        {/* MOD//02 */}
        <div className="cap-card cyber-border bg-[#0a0a0a]/90 backdrop-blur-md rounded-xl p-6 hover:border-emerald-400/60 transition-all flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-xs text-emerald-400">MOD//02</span>
              <span className="font-mono text-[10px] text-neutral-500">DNSPYTHON</span>
            </div>
            <h3 className="text-xl font-black tracking-tight text-white">DNS LOCK MATRIX</h3>
            <p className="font-mono text-xs text-neutral-400 mt-2">
              Real-time MX, SPF, DMARC, and DKIM alignment audit.
            </p>
          </div>

          {/* SVG DNS Lock Matrix Mini-Diagram */}
          <div className="border border-[#181818] bg-[#050505] rounded-lg p-3">
            <svg viewBox="0 0 220 70" className="w-full h-16">
              {[
                { x: 12, label: 'MX', color: '#34d399' },
                { x: 64, label: 'SPF', color: '#38bdf8' },
                { x: 116, label: 'DMARC', color: '#34d399' },
                { x: 168, label: 'DKIM', color: '#38bdf8' },
              ].map((item) => (
                <g key={item.label}>
                  <rect
                    x={item.x}
                    y="14"
                    width="42"
                    height="42"
                    rx="6"
                    fill="#0a0a0a"
                    stroke={item.color}
                    strokeOpacity="0.6"
                  />
                  <circle cx={item.x + 21} cy="29" r="3" fill={item.color} />
                  <text
                    x={item.x + 21}
                    y="47"
                    textAnchor="middle"
                    fill="#f5f5f5"
                    fontSize="8"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {item.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* MOD//03 */}
        <div className="cap-card cyber-border bg-[#0a0a0a]/90 backdrop-blur-md rounded-xl p-6 hover:border-neutral-400/60 transition-all flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-xs text-white">MOD//03</span>
              <span className="font-mono text-[10px] text-neutral-500">ZERO STORAGE</span>
            </div>
            <h3 className="text-xl font-black tracking-tight text-white">STATELESS SHIELD</h3>
            <p className="font-mono text-xs text-neutral-400 mt-2">
              In-memory OAuth processing with zero database persistence.
            </p>
          </div>

          {/* SVG Stateless Memory Shield Mini-Diagram */}
          <div className="border border-[#181818] bg-[#050505] rounded-lg p-3">
            <svg viewBox="0 0 220 70" className="w-full h-16">
              <rect x="16" y="20" width="52" height="30" rx="5" fill="#0a0a0a" stroke="#38bdf8" strokeOpacity="0.6" />
              <text x="42" y="38" textAnchor="middle" fill="#38bdf8" fontSize="8" fontFamily="JetBrains Mono, monospace">
                RAM
              </text>
              <line x1="68" y1="35" x2="96" y2="35" stroke="#34d399" strokeWidth="1.5" strokeDasharray="3 3" />
              <path
                d="M110 14 L128 21 V36 C128 47 120 55 110 58 C100 55 92 47 92 36 V21 Z"
                fill="#34d399"
                fillOpacity="0.12"
                stroke="#34d399"
                strokeWidth="1.5"
              />
              <line x1="128" y1="35" x2="154" y2="35" stroke="#737373" strokeWidth="1.5" strokeDasharray="3 3" />
              <rect x="154" y="20" width="50" height="30" rx="5" fill="#0a0a0a" stroke="#333333" />
              <text x="179" y="38" textAnchor="middle" fill="#737373" fontSize="8" fontFamily="JetBrains Mono, monospace">
                0-DB
              </text>
            </svg>
          </div>
        </div>
      </section>

      {/* =====================================================================
          FOOTER
          ===================================================================== */}
      <footer className="w-full border-t border-[#1f1f1f] pt-8 pb-6 relative overflow-hidden select-none mt-4">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-5 relative z-10">
          <div className="flex flex-wrap justify-center sm:justify-start gap-x-6 gap-y-2 font-mono text-xs tracking-wider text-neutral-500">
            <button
              type="button"
              onClick={() => setPolicyModal('privacy')}
              className="hover:text-sky-400 transition-colors cursor-pointer uppercase"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => setPolicyModal('terms')}
              className="hover:text-sky-400 transition-colors cursor-pointer uppercase"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="hover:text-sky-400 transition-colors flex items-center gap-1.5 cursor-pointer uppercase"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  apiStatus === 'online'
                    ? 'bg-emerald-400 animate-pulse'
                    : apiStatus === 'checking'
                    ? 'bg-sky-400 animate-pulse'
                    : 'bg-amber-400'
                }`}
              />
              <span>
                API: {apiStatus === 'online' ? 'Online' : apiStatus === 'checking' ? 'Checking' : 'Standby'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/guide')}
              className="hover:text-sky-400 transition-colors cursor-pointer uppercase"
            >
              Guide
            </button>
            <button
              type="button"
              onClick={() => navigate('/about')}
              className="hover:text-sky-400 transition-colors cursor-pointer uppercase"
            >
              Architecture
            </button>
          </div>

          <a
            href="https://github.com/rakshagaykwad6352/MailSentry"
            target="_blank"
            rel="noopener noreferrer"
            className="text-neutral-500 hover:text-white transition-colors flex items-center gap-1.5 font-mono text-xs"
            aria-label="MailSentry GitHub Repository"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.17-.02-2.12-3.2.69-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.66.79.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
            </svg>
            <span>GITHUB</span>
          </a>
        </div>

        {/* Oversized #0b0b0b Watermark */}
        <div className="w-full flex justify-center items-center select-none pointer-events-none my-4">
          <h2 className="text-[12vw] font-black tracking-tighter text-[#0b0b0b] uppercase leading-none">
            MailSentry
          </h2>
        </div>

        <div className="text-center relative z-10 border-t border-[#141414] pt-4">
          <p className="font-mono text-[10px] tracking-widest text-neutral-600 uppercase">
            © 2026 MailSentry Platforms <span className="text-neutral-700">|</span> Decoupled Cyber-Intelligence Hub
          </p>
        </div>
      </footer>

      {/* Inline Zero-Trust Policy Modal */}
      {policyModal && POLICY_COPY[policyModal] && (
        <div
          className="fixed inset-0 z-100 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPolicyModal(null)}
        >
          <div
            className="max-w-lg w-full bg-[#0a0a0a] border border-[#242424] rounded-xl p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-3">
              <h3 className="font-bold text-white tracking-tight">
                {POLICY_COPY[policyModal].title}
              </h3>
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                aria-label="Close modal"
                className="text-neutral-500 hover:text-white p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="font-mono text-xs text-neutral-300 leading-relaxed">
              {POLICY_COPY[policyModal].body}
            </p>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                className="px-4 py-2 rounded-lg border border-sky-400/50 bg-sky-400/10 text-sky-400 font-mono text-xs uppercase hover:bg-sky-400 hover:text-black transition-colors cursor-pointer"
              >
                Acknowledge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
