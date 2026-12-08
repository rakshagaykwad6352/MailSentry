import React, { useState } from 'react';
import {
  ShieldCheck,
  AlertOctagon,
  Cpu,
  Paperclip,
  Copy,
  Check,
  FileCode2,
  Terminal,
  ShieldAlert,
  Link2,
} from 'lucide-react';
import { SIGNAL_LABELS } from '../utils/securityEvaluation.js';
import TelemetryStream from './Terminal/TelemetryStream.jsx';

const INSPECTOR_TABS = [
  { id: 'signals', label: 'Signals & Anomalies', icon: ShieldAlert },
  { id: 'dns', label: 'DNS TXT Records', icon: FileCode2 },
  { id: 'json', label: 'Raw JSON Stream', icon: Terminal },
];

function highlightDnsRecord(record) {
  if (!record) return null;
  const tokens = record.split(/(\s+)/);
  return tokens.map((token, idx) => {
    const lower = token.toLowerCase();
    let cls = 'text-neutral-300';
    if (lower.startsWith('v=spf1') || lower.startsWith('v=dmarc1')) {
      cls = 'text-sky-400 font-bold';
    } else if (lower === '-all' || lower === 'p=reject') {
      cls = 'text-emerald-400 font-bold';
    } else if (lower === '~all' || lower === 'p=quarantine') {
      cls = 'text-sky-300 font-semibold';
    } else if (lower === '+all' || lower === '?all' || lower === 'p=none') {
      cls = 'text-amber-400 font-bold';
    } else if (lower.startsWith('include:') || lower.startsWith('rua=') || lower.startsWith('ruf=')) {
      cls = 'text-emerald-300';
    }
    return (
      <span key={`${idx}-${token}`} className={cls}>
        {token}
      </span>
    );
  });
}

export default function AnalysisResultCard({ data }) {
  const [activeTab, setActiveTab] = useState('signals');
  const [copiedRecord, setCopiedRecord] = useState(null);

  if (!data) return null;

  const { email_metadata: meta = {}, security_vectors: vectors = {} } = data;
  const dns = vectors.dns_infrastructure || {};
  const mlSignals = Array.isArray(vectors.ml_signals) ? vectors.ml_signals : [];
  const headerAnomalies = Array.isArray(vectors.header_anomalies) ? vectors.header_anomalies : [];
  const attachmentNames = Array.isArray(meta.attachment_names) ? meta.attachment_names : [];
  const dnsErrors = Array.isArray(dns.dns_error_details) ? dns.dns_error_details : [];

  const handleCopy = async (key, value) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedRecord(key);
      setTimeout(() => setCopiedRecord(null), 1800);
    } catch {
      setCopiedRecord(null);
    }
  };

  return (
    <div className="cyber-border bg-[#0a0a0a]/90 backdrop-blur-md rounded-xl p-5 md:p-6 space-y-5">
      {/* Compact Metadata Header */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 border-b border-[#181818] pb-4">
        <div className="md:col-span-6 bg-[#050505] border border-[#181818] rounded-lg p-3.5">
          <span className="block font-mono text-[10px] text-neutral-500 uppercase">Subject</span>
          <p className="text-sm font-semibold text-white truncate mt-0.5" title={meta.subject_line}>
            {meta.subject_line || '(No subject)'}
          </p>
        </div>

        <div className="md:col-span-4 bg-[#050505] border border-[#181818] rounded-lg p-3.5">
          <span className="block font-mono text-[10px] text-neutral-500 uppercase">Sender</span>
          <p className="font-mono text-xs text-neutral-300 truncate mt-0.5" title={meta.sender_raw}>
            {meta.sender_raw || 'Unknown sender'}
          </p>
        </div>

        <div className="md:col-span-2 bg-[#050505] border border-[#181818] rounded-lg p-3.5 flex flex-col justify-center">
          <span className="block font-mono text-[10px] text-neutral-500 uppercase">Artifacts</span>
          <div className="flex items-center gap-3 font-mono text-xs text-neutral-300 mt-0.5">
            <span className="inline-flex items-center gap-1" title="Extracted Links">
              <Link2 className="w-3 h-3 text-sky-400" /> {meta.links_count ?? 0}
            </span>
            <span className="inline-flex items-center gap-1" title="Attachments">
              <Paperclip className="w-3 h-3 text-emerald-400" /> {meta.attachments_count ?? 0}
            </span>
          </div>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap bg-[#050505] border border-[#1f1f1f] rounded-lg p-1 gap-1">
          {INSPECTOR_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const badgeCount =
              tab.id === 'signals' ? mlSignals.length + headerAnomalies.length : null;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-md font-mono text-[11px] uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-sky-400/15 text-sky-400 border border-sky-400/40 font-bold'
                    : 'text-neutral-400 hover:text-white border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {badgeCount !== null && badgeCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[9px] bg-rose-400/20 text-rose-300 border border-rose-400/30">
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[10px] text-neutral-500 uppercase">
          MODEL: <span className="text-neutral-300">{vectors.ml_model || 'tfidf_multinomial_nb'}</span>
        </span>
      </div>

      {/* Tab 1: Signals & Anomalies */}
      {activeTab === 'signals' && (
        <div className="space-y-4">
          {mlSignals.length === 0 && headerAnomalies.length === 0 ? (
            <div className="border border-emerald-400/30 bg-emerald-400/5 rounded-lg p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-400/15 border border-emerald-400/40 flex items-center justify-center text-emerald-400 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-mono text-xs font-bold text-emerald-400 uppercase">
                  Zero Linguistic or Header Anomalies Flagged
                </p>
                <p className="font-mono text-[11px] text-neutral-400 mt-0.5">
                  No spoofed display names, suspicious URIs, homoglyphs, or header mismatches detected.
                </p>
              </div>
            </div>
          ) : (
            <div className="border border-amber-400/30 bg-amber-400/5 rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-400 uppercase">
                <AlertOctagon className="w-4 h-4" />
                Active Signal Detections ({mlSignals.length + headerAnomalies.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {mlSignals.map((sig) => (
                  <span
                    key={sig}
                    className="inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-md bg-rose-400/10 border border-rose-400/30 text-rose-300"
                  >
                    <Cpu className="w-3 h-3 shrink-0" />
                    {SIGNAL_LABELS[sig] || sig}
                  </span>
                ))}
                {headerAnomalies.map((anom) => (
                  <span
                    key={anom}
                    className="inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-md bg-amber-400/10 border border-amber-400/30 text-amber-300"
                  >
                    {anom}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Attachments Pill List */}
          <div className="border border-[#181818] bg-[#050505] rounded-lg p-3.5 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] text-neutral-500 uppercase mr-1 inline-flex items-center gap-1">
              <Paperclip className="w-3 h-3 text-emerald-400" />
              Attachments:
            </span>
            {attachmentNames.length > 0 ? (
              attachmentNames.map((name) => (
                <span
                  key={name}
                  className="font-mono text-[11px] px-2.5 py-0.5 rounded bg-[#0a0a0a] border border-[#1f1f1f] text-neutral-300"
                >
                  {name}
                </span>
              ))
            ) : (
              <span className="font-mono text-[11px] text-neutral-500">None attached</span>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: DNS TXT Records */}
      {activeTab === 'dns' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-[#181818] bg-[#050505] rounded-lg p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-neutral-400 uppercase tracking-wider">
                SPF TXT RECORD ({meta.parsed_domain || 'domain'})
              </span>
              <button
                type="button"
                disabled={!dns.spf_string}
                onClick={() => handleCopy('spf', dns.spf_string)}
                className="border border-[#1f1f1f] bg-[#0a0a0a] hover:border-sky-400/50 text-neutral-300 rounded px-2 py-1 text-[10px] font-mono inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
              >
                {copiedRecord === 'spf' ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                {copiedRecord === 'spf' ? 'COPIED' : 'COPY'}
              </button>
            </div>
            <div className="font-mono text-xs break-all leading-relaxed bg-[#0a0a0a] border border-[#181818] rounded p-3">
              {dns.spf_string ? (
                highlightDnsRecord(dns.spf_string)
              ) : (
                <span className="text-neutral-500">
                  {dns.dns_lookup_error ? 'DNS lookup failed or timed out.' : 'No SPF record published.'}
                </span>
              )}
            </div>
          </div>

          <div className="border border-[#181818] bg-[#050505] rounded-lg p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-neutral-400 uppercase tracking-wider">
                DMARC TXT RECORD (_dmarc.{meta.parsed_domain || 'domain'})
              </span>
              <button
                type="button"
                disabled={!dns.dmarc_string}
                onClick={() => handleCopy('dmarc', dns.dmarc_string)}
                className="border border-[#1f1f1f] bg-[#0a0a0a] hover:border-sky-400/50 text-neutral-300 rounded px-2 py-1 text-[10px] font-mono inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
              >
                {copiedRecord === 'dmarc' ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                {copiedRecord === 'dmarc' ? 'COPIED' : 'COPY'}
              </button>
            </div>
            <div className="font-mono text-xs break-all leading-relaxed bg-[#0a0a0a] border border-[#181818] rounded p-3">
              {dns.dmarc_string ? (
                highlightDnsRecord(dns.dmarc_string)
              ) : (
                <span className="text-neutral-500">
                  {dns.dns_lookup_error ? 'DNS lookup failed or timed out.' : 'No DMARC record published.'}
                </span>
              )}
            </div>
          </div>

          {dnsErrors.length > 0 && (
            <div className="md:col-span-2 border border-amber-400/30 bg-amber-400/5 rounded-lg p-3 font-mono text-[11px] text-amber-300">
              Resolver Notes: {dnsErrors.join(' · ')}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Raw JSON Stream */}
      {activeTab === 'json' && <TelemetryStream data={data} />}
    </div>
  );
}
