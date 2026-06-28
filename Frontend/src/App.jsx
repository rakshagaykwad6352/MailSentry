import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { AlertTriangle } from 'lucide-react';

// Core Application Component & View Modules
import ParticleBackground from './Components/ParticleBackground.jsx';
import Landing from './pages/Landing.jsx';
import Dashboard from './pages/Dashboard.jsx';
import About from './pages/About.jsx';
import Guide from './pages/Guide.jsx';

// Existing Synchronous State Cleanup Actions
import { resetPipelineState } from './Slice/authSlice.js';

export default function App() {
  const dispatch = useDispatch();
  const [currentView, setCurrentView] = useState('landing');
  const errorState = useSelector((state) => state.auth.error);

  // Tab state switching engine with implicit data pipeline teardown resets
  const handleNav = (view) => {
    if (view === 'landing') {
      dispatch(resetPipelineState());
    }
    setCurrentView(view);
  };

  // Safe execution format rendering for nested structural payloads
  const renderErrorMessage = () => {
    if (!errorState) return null;
    if (typeof errorState === 'object') {
      return errorState.message || `Error Status Code: ${errorState.status}`;
    }
    return errorState;
  };

  const renderActiveView = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard />;
      case 'about':     return <About />;
      case 'guide':     return <Guide />;
      default:          return <Landing setView={setCurrentView} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative z-10 selection:bg-sky-400 selection:text-black">
      {/* 1. Global Interactive Particle Mesh Layer */}
      <ParticleBackground />

      {/* 2. Cyber-Brutalist Top Navigation Matrix */}
      <header className="h-24 cyber-border-b flex items-center justify-between px-6 md:px-16 bg-[#050505]/90 backdrop-blur-md z-50 sticky top-0">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => handleNav('landing')}>
          <div className="w-6 h-6 bg-sky-400 group-hover:bg-white transition-colors" />
          <span className="font-black text-2xl tracking-tighter">
            MAILSENTRY<span className="text-neutral-500 font-normal ml-1">CONSOLE</span>
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-10 font-mono text-sm tracking-widest">
          {['landing', 'dashboard', 'about', 'guide'].map((tab) => (
            <button
              key={tab}
              onClick={() => handleNav(tab)}
              className={`relative py-2 transition-colors cursor-pointer uppercase ${
                currentView === tab ? 'text-white font-bold' : 'text-neutral-500 hover:text-sky-400'
              }`}
            >
              / {tab}
              {currentView === tab && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-sky-400" />}
            </button>
          ))}
        </nav>
      </header>

      {/* 3. Global Real-Time Streaming Banner */}
      <div className="marquee-container cyber-border-b border-[#050505] z-40 relative">
        <div className="marquee-content">
          SECURE CONNECTION ESTABLISHED // OAUTH2 VALIDATION // BAYESIAN ML ENGINE ACTIVE // ZERO-LATENCY TELEMETRY STREAMING // PROTECTING SENSITIVE INFRASTRUCTURE // SECURE CONNECTION ESTABLISHED // OAUTH2 VALIDATION // BAYESIAN ML ENGINE ACTIVE //
        </div>
      </div>

      {/* 4. Active Ingestion Window Workspace Area */}
      <main className="flex-1 w-full relative z-40 pb-12 pt-6 max-w-7xl mx-auto px-6 md:px-0">
        {/* Dynamic Global Redux Exception Warnings Header banner */}
        {errorState && (
          <div className="bg-amber-950/40 border border-amber-700/50 text-amber-200 p-4 rounded-lg mb-6 flex items-center gap-3 font-mono text-xs">
            <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
            <p className="font-medium uppercase">[TRANSMISSION FAILURE]: {renderErrorMessage()}</p>
          </div>
        )}

        {renderActiveView()}
      </main>
    </div>
  );
}