import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { AlertTriangle, Menu, X, ShieldCheck } from 'lucide-react';

import ParticleBackground from './Components/ParticleBackground.jsx';
import Landing from './pages/Landing.jsx';
import Dashboard from './pages/Dashboard.jsx';
import About from './pages/About.jsx';
import Guide from './pages/Guide.jsx';

import { resetPipelineState } from './Slice/authSlice.js';

const NAV_TABS = ['landing', 'dashboard', 'about', 'guide'];

export default function App() {
  const dispatch = useDispatch();
  const [currentView, setCurrentView] = useState('landing');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { error: errorState, success, analysisResult } = useSelector((state) => state.auth);

  const handleNav = (view) => {
    dispatch(resetPipelineState());
    setCurrentView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderErrorMessage = () => {
    if (!errorState) return null;
    if (typeof errorState === 'object') {
      return errorState.message || `Error Status Code: ${errorState.status}`;
    }
    return errorState;
  };

  const renderActiveView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'about':
        return <About />;
      case 'guide':
        return <Guide />;
      default:
        return <Landing setView={handleNav} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative z-10 selection:bg-sky-400 selection:text-black">
      {/* 1. Global Interactive Particle Mesh Layer */}
      <ParticleBackground />

      {/* 2. Top Navigation Bar */}
      <header className="h-20 cyber-border-b flex items-center justify-between px-6 md:px-14 bg-[#050505]/85 backdrop-blur-xl z-50 sticky top-0">
        <button
          type="button"
          className="flex items-center gap-3 cursor-pointer group text-left"
          onClick={() => handleNav('landing')}
        >
          <div className="w-8 h-8 rounded-md bg-sky-400/15 border border-sky-400/40 flex items-center justify-center group-hover:bg-sky-400 group-hover:text-black text-sky-400 transition-all">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <span className="font-black text-xl md:text-2xl tracking-tight text-white">
            MAILSENTRY<span className="text-neutral-500 font-normal ml-1.5 text-sm md:text-base font-mono">CONSOLE</span>
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 font-mono text-xs tracking-widest">
          {NAV_TABS.map((tab) => {
            const active = currentView === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => handleNav(tab)}
                className={`relative py-2 px-1 transition-colors cursor-pointer uppercase flex items-center gap-1.5 ${
                  active ? 'text-white font-bold' : 'text-neutral-400 hover:text-sky-400'
                }`}
              >
                <span className={active ? 'text-sky-400' : 'text-neutral-600'}>/</span>
                {tab}
                {tab === 'dashboard' && success && analysisResult && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                )}
                {active && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-sky-400 rounded-full" />
                )}
              </button>
            );
          })}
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

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav className="md:hidden sticky top-20 z-50 bg-[#070707]/95 backdrop-blur-xl border-b border-[#1f1f1f] px-6 py-4 flex flex-col gap-2 font-mono text-xs tracking-widest">
          {NAV_TABS.map((tab) => {
            const active = currentView === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => handleNav(tab)}
                className={`w-full text-left px-4 py-3 rounded-md border transition-colors uppercase flex items-center justify-between cursor-pointer ${
                  active
                    ? 'border-sky-400/40 bg-sky-400/10 text-white font-bold'
                    : 'border-transparent text-neutral-400 hover:bg-[#111] hover:text-sky-400'
                }`}
              >
                <span>/ {tab}</span>
                {tab === 'dashboard' && success && analysisResult && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>
      )}

      {/* 3. Global Real-Time Streaming Banner */}
      <div className="marquee-container cyber-border-b border-[#050505] z-40 relative">
        <div className="marquee-content">
          SECURE CONNECTION ESTABLISHED // OAUTH2 VALIDATION // TF-IDF NAIVE BAYES ENGINE ACTIVE // REAL-TIME MX, SPF &amp; DMARC TELEMETRY // ZERO-STORAGE TRANSIENT INSPECTION // SECURE CONNECTION ESTABLISHED // OAUTH2 VALIDATION // TF-IDF NAIVE BAYES ENGINE ACTIVE //
        </div>
      </div>

      {/* 4. Active Ingestion Window Workspace Area */}
      <main className="flex-1 w-full relative z-40 pb-12 pt-4 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {errorState && (
          <div className="bg-amber-950/40 border border-amber-600/40 text-amber-200 px-4 py-3.5 rounded-lg mb-6 flex items-center justify-between gap-3 font-mono text-xs backdrop-blur-sm">
            <div className="flex items-center gap-3 min-w-0">
              <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
              <p className="font-medium wrap-break-word">
                <span className="text-amber-400 font-bold uppercase mr-1.5">[Transmission Failure]</span>
                {renderErrorMessage()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dispatch(resetPipelineState())}
              aria-label="Dismiss error"
              className="text-amber-300/70 hover:text-amber-100 p-1 rounded cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {renderActiveView()}
      </main>
    </div>
  );
}
