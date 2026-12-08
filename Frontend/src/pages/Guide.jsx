import React, { useEffect, useState } from 'react';
import { animate } from 'animejs';
import { KeyRound, MousePointerClick, ShieldCheck, AlertTriangle } from 'lucide-react';
import RiskGauge from '../Components/RiskGauge.jsx';
import { evaluateSecurityPosture, getAuthPillarMetrics } from '../utils/securityEvaluation.js';

const PHASES = [
  {
    id: 1,
    phase: 'PHASE 01',
    title: 'AUTHENTICATE',
    icon: KeyRound,
    rule: 'Transient OAuth 2.0 Scope (gmail.readonly)',
    summary:
      'Click Authenticate System on Landing or Connect Google OAuth in Dashboard. Your token lives strictly in Redux memory.',
    log: `> REQUESTING SCOPE: https://www.googleapis.com/auth/gmail.readonly\n> HANDSHAKE: VERIFIED (TRANSIENT RAM TOKEN)\n> DISPATCHING: POST /api/analyze-live`,
  },
  {
    id: 2,
    phase: 'PHASE 02',
    title: '1-CLICK SCAN',
    icon: MousePointerClick,
    rule: 'Instant Inbox Switching + Client Cache',
    summary:
      'MailSentry loads your last 10 inbox messages via POST /api/messages. Re-clicking any already-scanned email restores results from scanHistory in 0ms.',
    log: `> POST /api/messages { max_results: 10 }\n> CACHE HIT: msg_18f4a92c (0ms)\n> ACTIVE CONSOLE: /dashboard`,
  },
  {
    id: 3,
    phase: 'PHASE 03',
    title: 'DECODE TELEMETRY',
    icon: ShieldCheck,
    rule: 'Gauge + 4-Pillar Matrix + Live Signal Simulator',
    summary:
      'Combine the 0–100% Risk Gauge, 5-axis Radar, and MX/SPF/DMARC/DKIM policy meters. Test safe vs. spoofed payloads below.',
    log: null,
  },
];

const SIMULATED_PAYLOADS = {
  safe: {
    pipeline_execution_status: 'COMPLETED',
    email_metadata: {
      id: 'sim_safe_901',
      sender_raw: 'GitHub <noreply@github.com>',
      parsed_domain: 'github.com',
      subject_line: '[GitHub] Security alert cleared for MailSentry',
      reply_to_domain: 'github.com',
      return_path_domain: 'github.com',
      links_count: 1,
      attachments_count: 0,
      attachment_names: [],
    },
    security_vectors: {
      linguistic_ml_risk: 0.0,
      ml_model: 'tfidf_multinomial_nb',
      ml_signals: [],
      dkim_present: true,
      auth_results: { spf: 'pass', dkim: 'pass', dmarc: 'pass' },
      header_anomalies: [],
      dns_infrastructure: {
        has_valid_mx: true,
        spf_string: 'v=spf1 ip4:192.30.252.0/22 include:_netblocks.google.com -all',
        spf_policy: 'hardfail',
        dmarc_string: 'v=DMARC1; p=reject; pct=100; rua=mailto:dmarc@github.com',
        dmarc_policy: 'reject',
        dns_lookup_error: false,
        dns_error_details: [],
      },
    },
  },
  phishing: {
    pipeline_execution_status: 'COMPLETED',
    email_metadata: {
      id: 'sim_phish_404',
      sender_raw: 'PayPal Security <alert@paypa1-verify.xyz>',
      parsed_domain: 'paypa1-verify.xyz',
      subject_line: 'URGENT: Account suspended — verify password immediately',
      reply_to_domain: 'collect-creds.top',
      return_path_domain: 'mailer-node.xyz',
      links_count: 4,
      attachments_count: 1,
      attachment_names: ['invoice_reset.html.exe'],
    },
    security_vectors: {
      linguistic_ml_risk: 0.94,
      ml_model: 'tfidf_multinomial_nb',
      ml_signals: [
        'brand_display_name_spoofing',
        'lookalike_sender_domain',
        'double_extension_attachment',
      ],
      dkim_present: false,
      auth_results: { spf: 'fail', dkim: 'none', dmarc: 'fail' },
      header_anomalies: ['reply_to_domain_mismatch', 'return_path_mismatch'],
      dns_infrastructure: {
        has_valid_mx: true,
        spf_string: 'v=spf1 +all',
        spf_policy: 'allow_all',
        dmarc_string: null,
        dmarc_policy: null,
        dns_lookup_error: false,
        dns_error_details: [],
      },
    },
  },
};

export default function Guide() {
  const [activePhase, setActivePhase] = useState(3);
  const [simMode, setSimMode] = useState('safe');

  useEffect(() => {
    const anim = animate('.guide-viewport', {
      opacity: [0, 1],
      translateY: [10, 0],
      duration: 450,
      ease: 'outCubic',
    });
    return () => anim?.revert?.();
  }, [activePhase, simMode]);

  const currentPhase = PHASES.find((p) => p.id === activePhase) || PHASES[0];
  const simPayload = SIMULATED_PAYLOADS[simMode];
  const simPosture = evaluateSecurityPosture(simPayload);
  const simPillars = getAuthPillarMetrics(simPayload);

  return (
    <div className="w-full py-6 max-w-[1600px] mx-auto flex flex-col gap-8 pb-16">
      {/* Header */}
      <div className="border-b border-[#1f1f1f] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-sky-400 text-xs tracking-widest mb-1 uppercase">
            / 04 Operator Walkthrough
          </p>
          <h1 className="text-3xl md:text-4xl font-black tracking-tighter text-white">
            INTERACTIVE MANUAL
          </h1>
        </div>
        <span className="font-mono text-[11px] text-neutral-400 border border-[#1f1f1f] bg-[#0a0a0a] px-3 py-1.5 rounded-lg">
          LIVE SIGNAL SIMULATOR INCLUDED
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 3-Phase Selector */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          {PHASES.map((item) => {
            const Icon = item.icon;
            const active = activePhase === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePhase(item.id)}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  active
                    ? 'bg-sky-400/10 border-sky-400/60'
                    : 'bg-[#0a0a0a]/90 border-[#1f1f1f] hover:border-neutral-700'
                }`}
              >
                <div>
                  <span
                    className={`font-mono text-[10px] tracking-wider block ${
                      active ? 'text-sky-400 font-bold' : 'text-neutral-500'
                    }`}
                  >
                    {item.phase}
                  </span>
                  <span className="text-base font-bold text-white">{item.title}</span>
                </div>
                <Icon className={`w-4 h-4 ${active ? 'text-sky-400' : 'text-neutral-600'}`} />
              </button>
            );
          })}
        </div>

        {/* Right: Viewport */}
        <div className="lg:col-span-8 cyber-border bg-[#0a0a0a]/90 backdrop-blur-md rounded-xl p-6 md:p-7 space-y-6">
          <div className="guide-viewport space-y-6">
            <div className="border-b border-[#181818] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="font-mono text-[10px] text-sky-400 uppercase">
                  {currentPhase.phase} // RULE
                </span>
                <h2 className="text-xl font-black text-white tracking-tight">
                  {currentPhase.rule}
                </h2>
              </div>
              <span className="font-mono text-[10px] px-2.5 py-1 rounded bg-[#050505] border border-[#1f1f1f] text-neutral-400 self-start">
                SOC_GUIDE_V2
              </span>
            </div>

            <p className="font-mono text-xs md:text-sm text-neutral-300 leading-relaxed">
              {currentPhase.summary}
            </p>

            {/* Interactive Signal Simulator (highlighted in Phase 3, accessible anytime) */}
            <div className="border border-[#1f1f1f] bg-[#050505] rounded-xl p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#181818] pb-4">
                <div>
                  <h3 className="font-mono text-xs font-bold text-white uppercase tracking-wider">
                    Interactive Signal Simulator
                  </h3>
                  <p className="font-mono text-[11px] text-neutral-500 mt-0.5">
                    Toggle states to watch the Risk Gauge, DNS badges, and JSON react live.
                  </p>
                </div>

                <div className="inline-flex bg-[#0a0a0a] border border-[#1f1f1f] p-1 rounded-lg font-mono text-[11px] gap-1">
                  <button
                    type="button"
                    onClick={() => setSimMode('safe')}
                    className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                      simMode === 'safe'
                        ? 'bg-emerald-400/15 text-emerald-400 border border-emerald-400/40 font-bold'
                        : 'text-neutral-400 hover:text-white border border-transparent'
                    }`}
                  >
                    ✓ Verified Safe Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimMode('phishing')}
                    className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                      simMode === 'phishing'
                        ? 'bg-rose-400/15 text-rose-400 border border-rose-400/40 font-bold'
                        : 'text-neutral-400 hover:text-white border border-transparent'
                    }`}
                  >
                    ⚠ Spoofed Phishing Email
                  </button>
                </div>
              </div>

              {/* Live Reacting Gauge + DNS Badges */}
              <div className="flex flex-col md:flex-row items-center gap-6">
                <RiskGauge
                  riskIndex={simPosture.riskIndex}
                  tone={simPosture.tone}
                  threatLevel={simPosture.threatLevel}
                  size={116}
                />

                <div className="flex-1 w-full space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[10px]">
                    {[
                      { name: 'MX', ok: simPillars.mx.present },
                      { name: 'SPF', ok: simPillars.spf.strength >= 70 },
                      { name: 'DMARC', ok: simPillars.dmarc.strength >= 70 },
                      { name: 'DKIM', ok: simPillars.dkim.present },
                    ].map((badge) => (
                      <div
                        key={badge.name}
                        className={`px-2.5 py-2 rounded-lg border text-center ${
                          badge.ok
                            ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-400'
                            : 'border-rose-400/40 bg-rose-400/10 text-rose-400'
                        }`}
                      >
                        <div className="font-bold">{badge.name}</div>
                        <div className="text-[9px] mt-0.5">{badge.ok ? 'PASS' : 'FAIL'}</div>
                      </div>
                    ))}
                  </div>

                  {simPayload.security_vectors.ml_signals.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                      {simPayload.security_vectors.ml_signals.map((sig) => (
                        <span
                          key={sig}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-400/10 border border-rose-400/30 text-rose-300"
                        >
                          <AlertTriangle className="w-3 h-3" /> {sig}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="font-mono text-[11px] text-emerald-400">
                      {simPosture.summary}
                    </p>
                  )}
                </div>
              </div>

              {/* Live Simulated JSON / Phase Log */}
              <pre
                className={`bg-[#0a0a0a] border border-[#181818] rounded-lg p-4 font-mono text-[11px] overflow-x-auto max-h-56 custom-scroll ${
                  simMode === 'safe' ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {activePhase === 3 || !currentPhase.log
                  ? JSON.stringify(simPayload, null, 2)
                  : currentPhase.log}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
