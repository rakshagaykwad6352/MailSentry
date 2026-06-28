import React, { useEffect, useRef } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { useDispatch, useSelector } from 'react-redux';
import NetworkHub from '../Components/NetworkHub.jsx';
import { setTokenSuccess, setAuthFailure, executeLivePipeline } from '../Slice/authSlice';

export default function Landing({ setView }) {
  const dispatch = useDispatch();
  const { loading, success } = useSelector((state) => state.auth);
  const viewRef = useRef(null);
  const scrollRefs = useRef([]);

  useEffect(() => {
    if (success) {
      const delay = setTimeout(() => setView('dashboard'), 1200);
      return () => clearTimeout(delay);
    }
  }, [success, setView]);

  // Initial Hero Animation & Scroll Observer setup
  useEffect(() => {
    const anime = window.anime;
    if (!anime) return;
    
    // Slow, velvet fade-in for the hero section on load
    anime({
      targets: viewRef.current,
      opacity: [0, 1],
      translateY: [15, 0], // Drastically reduced movement for zero harshness
      duration: 1800,      // Sustained 1.8-second entry
      easing: 'easeOutQuad'
    });

    // Intersection Observer for fluid, unhurried scroll revealing
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            anime({
              targets: entry.target,
              opacity: [0, 1],
              translateY: [15, 0],  // Soft, micro-float upward
              duration: 2200,       // Over 2 full seconds for a deeply cinematic reveal
              easing: 'easeOutSine', // The flattest, most linear-decelerating curve available
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { 
        threshold: 0.02, 
        rootMargin: '0px 0px -100px 0px' // Triggers early so the slow fade matures perfectly into view
      }
    );

    scrollRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const login = useGoogleLogin({
    onSuccess: (res) => {
      dispatch(setTokenSuccess(res.access_token));
      dispatch(executeLivePipeline(res.access_token));
    },
    onError: (err) => dispatch(setAuthFailure(`OAuth verification rejected: ${err.error_description || 'Unknown'}`)),
    scope: 'https://www.googleapis.com/auth/gmail.readonly',
  });

  const addToRefs = (el) => {
    if (el && !scrollRefs.current.includes(el)) {
      scrollRefs.current.push(el);
    }
  };

  return (
    <div className="w-full flex flex-col gap-32 pb-0 overflow-hidden">
      
      {/* =====================================================================
          SECTION 01: HERO
          ===================================================================== */}
      <div ref={viewRef} className="w-full min-h-[calc(100vh-140px)] grid grid-cols-1 lg:grid-cols-2 items-center gap-4 px-6 lg:px-8 max-w-[1920px] mx-auto opacity-0 pt-12 lg:pt-0">
        
        {/* Left: Text - Flush left */}
        <div className="z-10 w-full flex flex-col justify-center text-left py-12 lg:pr-12">
          <div className="font-mono text-sky-400 text-sm mb-6 tracking-widest border border-sky-500 px-4 py-1 inline-block w-max bg-[#050505]/50 backdrop-blur-sm">
            / 01 SYSTEM ARCHITECTURE
          </div>
          
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter leading-none mb-8 drop-shadow-2xl text-white">
            DECOUPLED <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-neutral-300 to-neutral-600">SECURITY</span> <br />
            INTELLIGENCE HUB
          </h1>
          
          <p className="font-mono text-neutral-400 text-sm md:text-base max-w-xl leading-relaxed mb-12 bg-[#0a0a0a]/50 p-4 rounded-sm border border-[#1f1f1f]">
            ENTERPRISE-GRADE BAYESIAN THREAT MAPPING AND REAL-TIME DNS TELEMETRY, DELIVERED THROUGH A BEAUTIFUL, ZERO-LATENCY STREAMING ARCHITECTURE.
          </p>

          <div className="border border-[#1f1f1f] bg-[#0a0a0a]/90 backdrop-blur-md p-1 flex flex-col w-full max-w-md hover:border-sky-400 transition-colors duration-300">
            <button 
              onClick={() => login()}
              disabled={loading || success}
              className="relative w-full bg-[#050505] text-[#f5f5f5] font-bold text-lg py-5 hover:bg-sky-400 hover:text-[#050505] transition-all duration-300 disabled:opacity-50 group overflow-hidden"
            >
              <span className="relative z-10">{loading ? 'INITIALIZING HANDSHAKE...' : success ? 'ACCESS GRANTED' : 'AUTHENTICATE SYSTEM'}</span>
              {!loading && !success && <div className="absolute inset-0 bg-sky-400 w-0 group-hover:w-full transition-all duration-500 ease-out opacity-20"></div>}
            </button>
          </div>
        </div>

        {/* Right: 3D Object - Pushed right */}
        <div className="w-full h-[60vh] lg:h-[80vh] relative flex items-center justify-center lg:justify-end lg:translate-x-16 xl:translate-x-24">
          <NetworkHub />
        </div>
      </div>

      {/* =====================================================================
          SECTION 02: CORE CAPABILITIES
          ===================================================================== */}
      <div ref={addToRefs} className="w-full px-6 lg:px-20 max-w-[1920px] mx-auto opacity-0 flex flex-col gap-10">
        <div className="border-b border-[#1f1f1f] pb-6 flex flex-col md:flex-row justify-between items-end gap-6">
          <div>
            <p className="font-mono text-sky-400 text-sm tracking-widest mb-2">/ 02 CORE CAPABILITIES</p>
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-white">PIPELINE <span className="text-neutral-600">/</span> SPECS</h2>
          </div>
          <p className="font-mono text-xs text-neutral-500 max-w-xs md:text-right">
            MODULAR THREAT DETECTION POWERED BY ASYNCHRONOUS NODE CLUSTERS AND OAUTH 2.0 PROTOCOLS.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="relative overflow-hidden border border-[#1f1f1f] bg-[#0a0a0a] p-8 transition-all duration-500 hover:-translate-y-2 hover:border-sky-400 flex flex-col group min-h-80">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-stops))] from-sky-500/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
            <div className="relative z-10 flex flex-col h-full">
              <div className="text-sky-400 font-mono text-xs mb-4">MOD//01</div>
              <h3 className="text-2xl font-bold mb-4 text-white group-hover:text-sky-400 transition-colors">BAYESIAN MAPPING</h3>
              <div className="w-12 h-1 bg-sky-400 mb-6 group-hover:w-full transition-all duration-700 ease-out"></div>
              <p className="font-mono text-sm text-neutral-400 leading-relaxed grow">
                Incoming payloads are aggressively filtered through linguistic machine learning models, instantly isolating semantic anomalies and neutralizing MX logic flaws before they breach the perimeter.
              </p>
            </div>
          </div>
          
          <div className="relative overflow-hidden border border-[#1f1f1f] bg-[#0a0a0a] p-8 transition-all duration-500 hover:-translate-y-2 hover:border-emerald-400 flex flex-col group min-h-80">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-stops))] from-emerald-500/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
            <div className="relative z-10 flex flex-col h-full">
              <div className="text-emerald-400 font-mono text-xs mb-4">MOD//02</div>
              <h3 className="text-2xl font-bold mb-4 text-white group-hover:text-emerald-400 transition-colors">DNS TELEMETRY</h3>
              <div className="w-12 h-1 bg-emerald-400 mb-6 group-hover:w-full transition-all duration-700 ease-out"></div>
              <p className="font-mono text-sm text-neutral-400 leading-relaxed grow">
                Real-time ingestion of SPF, DKIM, and DMARC parameters. Visualized via zero-latency radar grids to provide immediate tactical oversight of domain-level infrastructure.
              </p>
            </div>
          </div>
          
          <div className="relative overflow-hidden border border-[#1f1f1f] bg-[#0a0a0a] p-8 transition-all duration-500 hover:-translate-y-2 hover:border-white flex flex-col group min-h-80">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-stops))] from-gray-200/15 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
            <div className="relative z-10 flex flex-col h-full">
              <div className="text-white font-mono text-xs mb-4">MOD//03</div>
              <h3 className="text-2xl font-bold mb-4 text-white transition-colors">ISOLATED AXIOS</h3>
              <div className="w-12 h-1 bg-white mb-6 group-hover:w-full transition-all duration-700 ease-out"></div>
              <p className="font-mono text-sm text-neutral-400 leading-relaxed grow">
                Frontend client requests are fully decoupled from the intelligence server. Token-based stateless verification ensures that network anomalies remain entirely firewalled from the UI.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          SECTION 03: VISUAL DATA FLOW
          ===================================================================== */}
      <div ref={addToRefs} className="w-full px-6 lg:px-20 max-w-[1920px] mx-auto opacity-0 mb-20">
        <div className="border border-[#1f1f1f] bg-[#0a0a0a] p-10 flex flex-col lg:flex-row items-center justify-between relative overflow-hidden">
          <div className="absolute inset-0 z-0 opacity-10 bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-size-[20px_20px] animate-[pulse_4s_ease-in-out_infinite]"></div>
          
          <div className="relative z-10 w-full lg:w-1/2 mb-8 lg:mb-0 text-center lg:text-left">
            <h3 className="text-3xl font-black text-white tracking-tight mb-4">READY TO INITIATE TRACE?</h3>
            <p className="font-mono text-neutral-400 text-sm">
              REQUIRE OAUTH CLEARANCE TO OPEN DASHBOARD SOCKETS.
            </p>
          </div>

          <div className="relative z-10 w-full lg:w-1/2 flex items-center justify-center lg:justify-end gap-4 font-mono text-xs text-sky-400">
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 border border-[#1f1f1f] flex items-center justify-center bg-[#050505]">USER</div>
              <span className="text-neutral-600">INPUT</span>
            </div>
            
            <div className="h-px w-12 bg-sky-400/50 relative">
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]"></div>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 border border-sky-400 flex items-center justify-center bg-sky-400/10 text-white">OAUTH</div>
              <span className="text-neutral-600">VERIFY</span>
            </div>

            <div className="h-px w-12 bg-emerald-400/50 relative">
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"></div>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 border border-emerald-400 flex items-center justify-center bg-emerald-400/10 text-emerald-400">CORE</div>
              <span className="text-neutral-600">PIPELINE</span>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          SECTION 04: BRAND FOOTER
          ===================================================================== */}
      <footer className="w-full bg-[#050505] border-t border-[#1f1f1f] pt-12 pb-8 px-6 md:px-16 relative overflow-hidden select-none mt-auto">
        
        <div className="max-w-[1920px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-6 relative z-10">
          
          <div className="flex flex-wrap justify-center sm:justify-start gap-x-6 gap-y-2 font-mono text-xs tracking-wider text-neutral-500">
            <a href="#privacy" className="hover:text-sky-400 transition-colors duration-300">PRIVACY</a>
            <a href="#terms" className="hover:text-sky-400 transition-colors duration-300">TERMS</a>
            <a href="#status" className="hover:text-sky-400 transition-colors duration-300 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              SYSTEM STATUS
            </a>
            <a href="#glossary" className="hover:text-sky-400 transition-colors duration-300">GLOSSARY</a>
            <a href="#cookies" className="hover:text-sky-400 transition-colors duration-300">COOKIES</a>
          </div>

          <div className="flex items-center gap-5 text-neutral-500">
            <a href="#linkedin" className="hover:text-white transition-colors duration-300" aria-label="LinkedIn">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
              </svg>
            </a>
            
            <a href="#instagram" className="hover:text-white transition-colors duration-300" aria-label="Instagram">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8A3.6 3.6 0 0 0 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6A3.6 3.6 0 0 0 16.4 4H7.6m4.4 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9m0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5m4.75-.75a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5z"/>
              </svg>
            </a>

            <a href="#x" className="hover:text-white transition-colors duration-300" aria-label="X">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>
          </div>
        </div>

        {/* Center Row: Massive Ambient Text Watermark */}
        <div className="w-full flex justify-center items-center select-none pointer-events-none my-4 md:my-2">
          <h1 className="text-[14vw] font-black tracking-tighter text-[#0b0b0b] uppercase leading-none font-sans">
            MailSentry
          </h1>
        </div>

        {/* Bottom Row: Copyright Architecture Metadata */}
        <div className="max-w-[1920px] mx-auto text-center relative z-10 border-t border-[#121212] pt-4">
          <p className="font-mono text-[10px] tracking-widest text-neutral-600 uppercase">
            © 2026 MailSentry PLATFORMS <span className="text-neutral-700">|</span> DEPLOYED VIA SECURE ASYNC GATEWAYS
          </p>
        </div>
      </footer>
      
    </div>
  );
}