import React, { useEffect, useRef, useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { useDispatch, useSelector } from 'react-redux';
import { animate } from 'animejs';
import { X, ShieldCheck, ArrowRight } from 'lucide-react';
import NetworkHub from '../Components/NetworkHub.jsx';
import PipelineServices from '../Services/authServices.js';
import { setTokenSuccess, setAuthFailure, executeLivePipeline } from '../Slice/authSlice';

const POLICY_COPY = {
  privacy: {
    title: 'Zero-Storage Privacy Policy',
    body: 'MailSentry requests transient read-only access (gmail.readonly) to inspect your latest inbox message headers and body text in memory. Access tokens and email contents are never persisted to a database or written to disk.',
  },
  terms: {
    title: 'Operational Terms & Scope',
    body: 'MailSentry provides automated heuristic, Naive Bayes NLP, and public DNS (MX, SPF, DMARC) security telemetry for informational triage. Always verify critical communications through out-of-band channels.',
  },
};

export default function Landing({ setView }) {
  const dispatch = useDispatch();
  const { loading, success } = useSelector((state) => state.auth);
  const viewRef = useRef(null);
  const scrollRefs = useRef([]);
  const pendingRedirectRef = useRef(false);
  const [apiStatus, setApiStatus] = useState('checking');
  const [policyModal, setPolicyModal] = useState(null);

  useEffect(() => {
    if (success && pendingRedirectRef.current) {
      pendingRedirectRef.current = false;
      const delay = setTimeout(() => setView('dashboard'), 1200);
      return () => clearTimeout(delay);
    }
  }, [success, setView]);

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
    const animations = [];

    if (viewRef.current) {
      animations.push(
        animate(viewRef.current, {
          opacity: [0, 1],
          translateY: [15, 0],
          duration: 1200,
          ease: 'outQuad',
        })
      );
    }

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
                translateY: [15, 0],
                duration: 1400,
                ease: 'outSine',
              })
            );
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.02,
        rootMargin: '0px 0px -100px 0px',
      }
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

  const login = useGoogleLogin({
    onSuccess: (res) => {
      pendingRedirectRef.current = true;
      dispatch(setTokenSuccess(res.access_token));
      dispatch(executeLivePipeline(res.access_token));
    },
    onError: (err) => {
      pendingRedirectRef.current = false;
      dispatch(setAuthFailure(`OAuth verification rejected: ${err.error_description || 'Unknown'}`));
    },
    scope: 'https://www.googleapis.com/auth/gmail.readonly',
  });

  const addToRefs = (el) => {
    if (el && !scrollRefs.current.includes(el)) {
      scrollRefs.current.push(el);
    }
  };

  return (
    <div className="w-full flex flex-col gap-24 md:gap-28 pb-0 overflow-hidden">
      {/* =====================================================================
          SECTION 01: HERO
          ===================================================================== */}
      <div
        ref={viewRef}
        className="w-full min-h-[calc(100vh-140px)] grid grid-cols-1 lg:grid-cols-2 items-center gap-6 px-2 lg:px-6 max-w-[1920px] mx-auto pt-8 lg:pt-0"
      >
        {/* Left: Text */}
        <div className="z-10 w-full flex flex-col justify-center text-left py-8 lg:pr-10">
          <div className="font-mono text-sky-400 text-xs mb-6 tracking-widest border border-sky-500/40 rounded-md px-3.5 py-1.5 inline-block w-max bg-sky-500/5 backdrop-blur-sm uppercase">
            / 01 System Architecture
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-[5.2rem] font-black tracking-tighter leading-[0.95] mb-7 drop-shadow-2xl text-white">
            DECOUPLED <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-sky-300 via-neutral-200 to-emerald-300">
              SECURITY
            </span>{' '}
            <br />
            INTELLIGENCE HUB
          </h1>

          <p className="font-mono text-neutral-300 text-sm md:text-base max-w-xl leading-relaxed mb-10 bg-[#0a0a0a]/75 p-4 rounded-xl border border-[#1f1f1f]">
            Real-time phishing inspection powered by TF-IDF Naive Bayes NLP scoring, Gmail header verification, and live MX, SPF, and DMARC DNS telemetry.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full max-w-lg">
            <button
              type="button"
              onClick={() => login()}
              disabled={loading || success}
              className="relative flex-1 rounded-xl border border-sky-400/60 bg-sky-400/10 text-white font-bold text-sm tracking-widest py-4 px-6 hover:bg-sky-400 hover:text-[#050505] transition-all duration-300 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 uppercase"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{loading ? 'Initializing Handshake...' : success ? 'Access Granted' : 'Authenticate System'}</span>
            </button>

            <button
              type="button"
              onClick={() => setView('dashboard')}
              className="rounded-xl border border-[#262626] bg-[#0a0a0a] text-neutral-300 hover:text-white hover:border-neutral-500 font-mono text-xs tracking-widest py-4 px-5 transition-all cursor-pointer flex items-center justify-center gap-2 uppercase"
            >
              <span>Console</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: 3D Object */}
        <div className="w-full h-[52vh] lg:h-[76vh] relative flex items-center justify-center lg:justify-end">
          <NetworkHub />
        </div>
      </div>

      {/* =====================================================================
          SECTION 02: CORE CAPABILITIES
          ===================================================================== */}
      <div ref={addToRefs} className="w-full px-2 lg:px-8 max-w-[1920px] mx-auto flex flex-col gap-10">
        <div className="border-b border-[#1f1f1f] pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <p className="font-mono text-sky-400 text-xs tracking-widest mb-2 uppercase">/ 02 Core Capabilities</p>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white">
              PIPELINE <span className="text-neutral-600">/</span> SPECS
            </h2>
          </div>
          <p className="font-mono text-xs text-neutral-400 max-w-xs md:text-right">
            Modular threat detection powered by FastAPI worker threads and OAuth 2.0 read-only scopes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="relative overflow-hidden border border-[#1f1f1f] bg-[#0a0a0a] rounded-xl p-8 transition-all duration-500 hover:-translate-y-1.5 hover:border-sky-400 flex flex-col group min-h-76">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-stops))] from-sky-500/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            <div className="relative z-10 flex flex-col h-full">
              <div className="text-sky-400 font-mono text-xs mb-4">MOD//01</div>
              <h3 className="text-2xl font-bold mb-4 text-white group-hover:text-sky-400 transition-colors">BAYESIAN MAPPING</h3>
              <div className="w-12 h-1 bg-sky-400 mb-6 group-hover:w-full transition-all duration-700 ease-out" />
              <p className="font-mono text-sm text-neutral-400 leading-relaxed grow">
                Email subjects and decoded MIME bodies are evaluated via TF-IDF + Multinomial Naive Bayes alongside URL and urgency heuristics.
              </p>
            </div>
          </div>

          <div className="relative overflow-hidden border border-[#1f1f1f] bg-[#0a0a0a] rounded-xl p-8 transition-all duration-500 hover:-translate-y-1.5 hover:border-emerald-400 flex flex-col group min-h-76">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-stops))] from-emerald-500/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            <div className="relative z-10 flex flex-col h-full">
              <div className="text-emerald-400 font-mono text-xs mb-4">MOD//02</div>
              <h3 className="text-2xl font-bold mb-4 text-white group-hover:text-emerald-400 transition-colors">DNS TELEMETRY</h3>
              <div className="w-12 h-1 bg-emerald-400 mb-6 group-hover:w-full transition-all duration-700 ease-out" />
              <p className="font-mono text-sm text-neutral-400 leading-relaxed grow">
                Live inspection of MX records, SPF policies, DMARC enforcement, DKIM headers, and Return-Path / Reply-To domain alignment.
              </p>
            </div>
          </div>

          <div className="relative overflow-hidden border border-[#1f1f1f] bg-[#0a0a0a] rounded-xl p-8 transition-all duration-500 hover:-translate-y-1.5 hover:border-neutral-300 flex flex-col group min-h-76">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-stops))] from-gray-200/15 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            <div className="relative z-10 flex flex-col h-full">
              <div className="text-white font-mono text-xs mb-4">MOD//03</div>
              <h3 className="text-2xl font-bold mb-4 text-white transition-colors">DECOUPLED GATEWAY</h3>
              <div className="w-12 h-1 bg-white mb-6 group-hover:w-full transition-all duration-700 ease-out" />
              <p className="font-mono text-sm text-neutral-400 leading-relaxed grow">
                Stateless Redux + Axios client decoupled from the FastAPI server, isolating transient OAuth inspection from persistent UI state.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          SECTION 03: VISUAL DATA FLOW
          ===================================================================== */}
      <div ref={addToRefs} className="w-full px-2 lg:px-8 max-w-[1920px] mx-auto mb-12">
        <div className="border border-[#1f1f1f] bg-[#0a0a0a] rounded-xl p-8 md:p-10 flex flex-col lg:flex-row items-center justify-between relative overflow-hidden">
          <div className="absolute inset-0 z-0 opacity-10 bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-size-[20px_20px] animate-[pulse_4s_ease-in-out_infinite]" />

          <div className="relative z-10 w-full lg:w-1/2 mb-8 lg:mb-0 text-center lg:text-left">
            <h3 className="text-2xl md:text-3xl font-black text-white tracking-tight mb-3">READY TO INITIATE TRACE?</h3>
            <p className="font-mono text-neutral-400 text-sm">
              Authorize read-only OAuth clearance to stream live inbox security telemetry.
            </p>
          </div>

          <div className="relative z-10 w-full lg:w-1/2 flex items-center justify-center lg:justify-end gap-4 font-mono text-xs text-sky-400">
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-lg border border-[#1f1f1f] flex items-center justify-center bg-[#050505]">USER</div>
              <span className="text-neutral-500">INPUT</span>
            </div>

            <div className="h-px w-10 sm:w-12 bg-sky-400/50 relative">
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-lg border border-sky-400 flex items-center justify-center bg-sky-400/10 text-white">OAUTH</div>
              <span className="text-neutral-500">VERIFY</span>
            </div>

            <div className="h-px w-10 sm:w-12 bg-emerald-400/50 relative">
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-lg border border-emerald-400 flex items-center justify-center bg-emerald-400/10 text-emerald-400">CORE</div>
              <span className="text-neutral-500">PIPELINE</span>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          SECTION 04: BRAND FOOTER
          ===================================================================== */}
      <footer className="w-full bg-[#050505] border-t border-[#1f1f1f] pt-10 pb-8 px-4 md:px-10 relative overflow-hidden select-none mt-auto">
        <div className="max-w-[1920px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-6 relative z-10">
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
              onClick={() => setView('dashboard')}
              className="hover:text-sky-400 transition-colors flex items-center gap-1.5 cursor-pointer uppercase"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  apiStatus === 'online'
                    ? 'bg-emerald-500 animate-pulse'
                    : apiStatus === 'checking'
                    ? 'bg-sky-400 animate-pulse'
                    : 'bg-amber-500'
                }`}
              />
              <span>
                API: {apiStatus === 'online' ? 'Online' : apiStatus === 'checking' ? 'Checking' : 'Standby'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setView('guide')}
              className="hover:text-sky-400 transition-colors cursor-pointer uppercase"
            >
              Guide
            </button>
            <button
              type="button"
              onClick={() => setView('about')}
              className="hover:text-sky-400 transition-colors cursor-pointer uppercase"
            >
              Architecture
            </button>
          </div>

          <div className="flex items-center gap-4 text-neutral-500">
            <a
              href="https://github.com/rakshagaykwad6352/MailSentry"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors duration-300 flex items-center gap-1.5 font-mono text-xs"
              aria-label="MailSentry GitHub Repository"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.17-.02-2.12-3.2.69-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.66.79.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
              <span>GITHUB</span>
            </a>
          </div>
        </div>

        <div className="w-full flex justify-center items-center select-none pointer-events-none my-4 md:my-2">
          <h2 className="text-[13vw] font-black tracking-tighter text-[#0b0b0b] uppercase leading-none font-sans">
            MailSentry
          </h2>
        </div>

        <div className="max-w-[1920px] mx-auto text-center relative z-10 border-t border-[#121212] pt-4">
          <p className="font-mono text-[10px] tracking-widest text-neutral-600 uppercase">
            © 2026 MailSentry Platforms <span className="text-neutral-700">|</span> Deployed via Decoupled Async Gateways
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
              <h3 className="font-bold text-white tracking-tight">{POLICY_COPY[policyModal].title}</h3>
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
