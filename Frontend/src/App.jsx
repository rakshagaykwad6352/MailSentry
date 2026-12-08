import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Routes, Route, NavLink, Navigate, useLocation } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import {
  AlertTriangle,
  Menu,
  X,
  ShieldCheck,
  Download,
  Activity,
  Cpu,
  Lock,
} from 'lucide-react';

import Landing from './pages/Landing.jsx';
import { RouteSkeleton } from './Components/Skeletons.jsx';
import PipelineServices from './services/authServices.js';
import { resetPipelineState } from './store/authSlice.js';
import { downloadAnalysisJson } from './utils/securityEvaluation.js';

const ParticleBackground = lazy(() => import('./Components/ParticleBackground.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Guide = lazy(() => import('./pages/Guide.jsx'));

const NAV_ROUTES = [
  { path: '/', label: 'Home' },
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/about', label: 'About' },
  { path: '/guide', label: 'Guide' },
];

export default function App() {
  const dispatch = useDispatch();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [health, setHealth] = useState({ status: 'checking', latencyMs: null });
  const { error: errorState, success, analysisResult } = useSelector((state) => state.auth);

  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    const pingHealth = async () => {
      const start = performance.now();
      try {
        const res = await PipelineServices.checkHealth();
        const elapsed = Math.max(1, Math.round(performance.now() - start));
        if (active) {
          setHealth({
            status: res?.status === 'ONLINE' ? 'online' : 'standby',
            latencyMs: elapsed,
          });
        }
      } catch {
        if (active) {
          setHealth({ status: 'standby', latencyMs: null });
        }
      }
    };

    pingHealth();
    const interval = setInterval(pingHealth, 60000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const renderErrorMessage = () => {
    if (!errorState) return null;
    if (typeof errorState === 'object') {
      return errorState.message || `Error Status Code: ${errorState.status}`;
    }
    return errorState;
  };

  return (
    <div className="min-h-screen flex flex-col relative z-10 selection:bg-sky-400 selection:text-black">
      {/* 1. Ambient Lazy-Loaded Three.js Particle Layer */}
      <Suspense fallback={null}>
        <ParticleBackground />
      </Suspense>

      {/* 2. Sticky SOC Header (h-16) */}
      <header className="h-16 cyber-border-b flex items-center justify-between px-4 sm:px-8 lg:px-14 bg-[#050505]/85 backdrop-blur-xl z-50 sticky top-0">
        <NavLink
          to="/"
          className="flex items-center gap-3 group text-left"
          onClick={() => dispatch(resetPipelineState())}
        >
          <div className="w-8 h-8 rounded-md bg-sky-400/15 border border-sky-400/40 flex items-center justify-center group-hover:bg-sky-400 group-hover:text-black text-sky-400 transition-all">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <span className="font-black text-lg sm:text-xl tracking-tighter text-white">
            MAILSENTRY
            <span className="text-neutral-500 font-normal ml-1.5 text-xs sm:text-sm font-mono">
              // CONSOLE
            </span>
          </span>
        </NavLink>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-7 font-mono text-xs tracking-widest">
          {NAV_ROUTES.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={() => dispatch(resetPipelineState())}
              className={({ isActive }) =>
                `relative py-2 px-1 transition-colors uppercase flex items-center gap-1.5 ${
                  isActive ? 'text-white font-bold' : 'text-neutral-400 hover:text-sky-400'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={isActive ? 'text-sky-400' : 'text-neutral-600'}>/</span>
                  <span>{item.label}</span>
                  {item.path === '/dashboard' && success && analysisResult && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-sky-400 rounded-full" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          className="md:hidden p-2 rounded-md border border-[#1f1f1f] bg-[#0a0a0a] text-neutral-300 hover:text-sky-400 hover:border-sky-400/50 transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Slide-Down Drawer */}
      {mobileMenuOpen && (
        <nav className="md:hidden sticky top-16 z-50 bg-[#070707]/95 backdrop-blur-xl border-b border-[#1f1f1f] px-4 py-3 flex flex-col gap-1.5 font-mono text-xs tracking-widest">
          {NAV_ROUTES.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={() => dispatch(resetPipelineState())}
              className={({ isActive }) =>
                `w-full text-left px-4 py-2.5 rounded-md border transition-colors uppercase flex items-center justify-between ${
                  isActive
                    ? 'border-sky-400/40 bg-sky-400/10 text-white font-bold'
                    : 'border-transparent text-neutral-400 hover:bg-[#111] hover:text-sky-400'
                }`
              }
            >
              <span>/ {item.label}</span>
              {item.path === '/dashboard' && success && analysisResult && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </NavLink>
          ))}
        </nav>
      )}

      {/* 3. Live Telemetry Status Strip (28px Monospace Bar) */}
      <div className="h-7 cyber-border-b bg-[#0a0a0a]/95 backdrop-blur-md z-40 px-4 sm:px-8 lg:px-14 flex items-center justify-between font-mono text-[10px] tracking-wider text-neutral-400 overflow-x-auto no-print">
        <div className="flex items-center gap-4 shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                health.status === 'online'
                  ? 'bg-emerald-400 animate-pulse'
                  : health.status === 'checking'
                  ? 'bg-sky-400 animate-pulse'
                  : 'bg-amber-400'
              }`}
            />
            <Activity className="w-3 h-3 text-neutral-500" />
            <span className={health.status === 'online' ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
              {health.status === 'online'
                ? `ONLINE • ${health.latencyMs}ms`
                : health.status === 'checking'
                ? 'PINGING API...'
                : 'STANDBY (COLD START READY)'}
            </span>
          </span>

          <span className="hidden sm:inline-flex items-center gap-1.5 border-l border-[#1f1f1f] pl-4">
            <Cpu className="w-3 h-3 text-sky-400" />
            <span>ENGINE: TF-IDF + MNB</span>
          </span>

          <span className="hidden md:inline-flex items-center gap-1.5 border-l border-[#1f1f1f] pl-4 text-emerald-400/90">
            <Lock className="w-3 h-3" />
            <span>READ-ONLY SESSION</span>
          </span>
        </div>

        <button
          type="button"
          disabled={!analysisResult}
          onClick={() => downloadAnalysisJson(analysisResult)}
          className="inline-flex items-center gap-1.5 text-sky-400 hover:text-white disabled:text-neutral-600 disabled:cursor-not-allowed cursor-pointer transition-colors shrink-0 uppercase"
          title={analysisResult ? 'Export active scan JSON' : 'Run a scan to enable export'}
        >
          <Download className="w-3 h-3" />
          <span className="hidden sm:inline">Quick Export</span>
          <span className="sm:hidden">JSON</span>
        </button>
      </div>

      {/* 4. Main Workspace */}
      <main className="flex-1 w-full relative z-30 pb-10 pt-4 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {errorState && (
          <div className="bg-rose-950/40 border border-rose-500/40 text-rose-200 px-4 py-3 rounded-lg mb-5 flex items-center justify-between gap-3 font-mono text-xs backdrop-blur-md">
            <div className="flex items-center gap-3 min-w-0">
              <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
              <p className="font-medium break-words">
                <span className="text-amber-400 font-bold uppercase mr-1.5">
                  [Transmission Alert]
                </span>
                {renderErrorMessage()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dispatch(resetPipelineState())}
              aria-label="Dismiss error"
              className="text-rose-300/70 hover:text-white p-1 rounded cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <Suspense fallback={<RouteSkeleton />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/about" element={<About />} />
            <Route path="/guide" element={<Guide />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}
