import React, { useEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import {
  Copy,
  Check,
  Layers,
  Server,
  Cpu,
  ArrowLeftRight,
  Terminal,
  ShieldCheck,
} from 'lucide-react';

const ARCH_NODES = [
  {
    id: 'frontend',
    tag: 'CLIENT // SPA',
    title: 'React + Redux + Three.js',
    icon: Layers,
    tone: 'sky',
    specs: [
      'React 18.3 + Vite 8 + Tailwind v4',
      'Redux Toolkit session & scanHistory cache',
      'Lazy Three.js WebGL & Chart.js v4 radar',
      '@react-oauth/google (gmail.readonly)',
    ],
  },
  {
    id: 'gateway',
    tag: 'API // ASYNC GATEWAY',
    title: 'Stateless FastAPI Worker',
    icon: Server,
    tone: 'emerald',
    specs: [
      'GET /health (10s timeout heartbeat)',
      'POST /api/messages (top 10 inbox metadata)',
      'POST /api/analyze-live (65s cold-start safe)',
      'Zero database — RAM-only token execution',
    ],
  },
  {
    id: 'engines',
    tag: 'CORE // SUB-ENGINES',
    title: 'Scikit-Learn + DNSPython',
    icon: Cpu,
    tone: 'sky',
    specs: [
      'TF-IDF + MultinomialNB phishing scorer',
      '19 URL, homoglyph & spoofing heuristics',
      'Live MX, SPF & _dmarc TXT policy probes',
      'Gmail REST MIME & auth header extractor',
    ],
  },
];

const QUICKSTART_TABS = {
  env: {
    label: '01 .ENV',
    subtitle: 'Configure OAuth Client ID and FastAPI gateway endpoint in Frontend/.env',
    code: `VITE_API_BASE_URL=http://127.0.0.1:8000\nVITE_GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID`,
  },
  local: {
    label: '02 RUN LOCAL',
    subtitle: 'Boot the stateless FastAPI gateway and Vite React frontend locally',
    code: `# Terminal 1 — FastAPI Telemetry Gateway\ncd Backend && uvicorn main:app --reload --port 8000\n\n# Terminal 2 — Vite React Console\ncd Frontend && npm run dev`,
  },
  curl: {
    label: '03 CURL PAYLOAD',
    subtitle: 'Dispatch a transient read-only Google OAuth access token directly to /api/analyze-live',
    code: `curl -X POST http://127.0.0.1:8000/api/analyze-live \\\n  -H "Content-Type: application/json" \\\n  -d '{"token": "<GOOGLE_OAUTH_ACCESS_TOKEN>"}'`,
  },
};

export default function About() {
  const viewRef = useRef(null);
  const [selectedNode, setSelectedNode] = useState(ARCH_NODES[0]);
  const [activeTab, setActiveTab] = useState('env');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [activeTab]);

  useEffect(() => {
    const anims = [];
    if (viewRef.current) {
      anims.push(
        animate(viewRef.current, {
          opacity: [0, 1],
          translateY: [12, 0],
          duration: 600,
          ease: 'outQuad',
        })
      );
    }
    anims.push(
      animate('.arch-node-card', {
        opacity: [0, 1],
        translateY: [20, 0],
        delay: stagger(100, { start: 120 }),
        duration: 700,
        ease: 'outExpo',
      })
    );
    return () => anims.forEach((a) => a?.revert?.());
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(QUICKSTART_TABS[activeTab].code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div ref={viewRef} className="w-full py-6 max-w-[1600px] mx-auto flex flex-col gap-10 pb-16">
      {/* Header */}
      <div className="border-b border-[#1f1f1f] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-sky-400 text-xs tracking-widest mb-1 uppercase">
            / 03 System Architecture
          </p>
          <h1 className="text-3xl md:text-4xl font-black tracking-tighter text-white">
            DECOUPLED TOPOLOGY
          </h1>
        </div>
        <span className="font-mono text-[11px] px-3 py-1.5 rounded-lg border border-[#1f1f1f] bg-[#0a0a0a] text-emerald-400 inline-flex items-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          ZERO-PERSISTENCE DESIGN
        </span>
      </div>

      {/* Visual Architecture Schematic (Interactive Node Cards) */}
      <section className="cyber-border bg-[#0a0a0a]/90 backdrop-blur-md rounded-xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#181818] pb-4">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-white uppercase">
            <ArrowLeftRight className="w-4 h-4 text-sky-400" />
            <span>Frontend ↔ Stateless Backend Schematic</span>
          </div>
          <span className="font-mono text-[10px] text-neutral-500 uppercase">
            Select a tier to inspect contracts
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          {ARCH_NODES.map((node, idx) => {
            const Icon = node.icon;
            const active = selectedNode.id === node.id;
            const toneClass =
              node.tone === 'emerald'
                ? 'border-emerald-400/60 bg-emerald-400/10'
                : 'border-sky-400/60 bg-sky-400/10';
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setSelectedNode(node)}
                className={`arch-node-card text-left rounded-xl p-5 border transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                  active ? toneClass : 'border-[#181818] bg-[#050505] hover:border-neutral-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-neutral-400 uppercase">
                    0{idx + 1} · {node.tag}
                  </span>
                  <Icon
                    className={`w-4 h-4 ${
                      node.tone === 'emerald' ? 'text-emerald-400' : 'text-sky-400'
                    }`}
                  />
                </div>
                <h2 className="text-lg font-black tracking-tight text-white">{node.title}</h2>
                <div className="space-y-1.5 border-t border-[#181818] pt-3">
                  {node.specs.map((spec) => (
                    <div
                      key={spec}
                      className="font-mono text-[11px] text-neutral-300 flex items-center gap-2"
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          node.tone === 'emerald' ? 'bg-emerald-400' : 'bg-sky-400'
                        }`}
                      />
                      <span>{spec}</span>
                    </div>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        <div className="border border-[#181818] bg-[#050505] rounded-lg px-4 py-3 font-mono text-xs text-neutral-300 flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong className="text-sky-400 uppercase">Active Tier:</strong> {selectedNode.title}
          </span>
          <span className="text-neutral-500">
            Transport: HTTPS JSON • Scope: gmail.readonly • Timeout: 65s
          </span>
        </div>
      </section>

      {/* 3-Tab Interactive CLI/API Quickstart Terminal */}
      <section className="cyber-border bg-[#0a0a0a]/90 backdrop-blur-md rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#181818] pb-4">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <h2 className="font-mono text-xs font-bold text-white uppercase tracking-wider">
              Developer Quickstart Terminal
            </h2>
          </div>

          <div className="inline-flex bg-[#050505] border border-[#1f1f1f] rounded-lg p-1 gap-1">
            {Object.entries(QUICKSTART_TABS).map(([key, tab]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`px-3 py-1.5 rounded-md font-mono text-[11px] uppercase transition-all cursor-pointer ${
                  activeTab === key
                    ? 'bg-sky-400 text-[#050505] font-bold'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <p className="font-mono text-xs text-neutral-400">
          {QUICKSTART_TABS[activeTab].subtitle}
        </p>

        <div className="bg-[#050505] border border-[#181818] rounded-lg p-5 relative">
          <button
            type="button"
            onClick={handleCopy}
            className="absolute top-3.5 right-3.5 border border-[#1f1f1f] bg-[#0a0a0a] hover:border-sky-400/50 rounded-md px-3 py-1.5 text-[11px] font-mono text-neutral-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? 'COPIED' : 'COPY'}</span>
          </button>

          <pre className="font-mono text-xs md:text-sm text-emerald-400 overflow-x-auto pr-20 leading-relaxed">
            {QUICKSTART_TABS[activeTab].code}
          </pre>
        </div>
      </section>
    </div>
  );
}
