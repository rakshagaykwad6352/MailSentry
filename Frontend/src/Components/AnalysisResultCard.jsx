import React from 'react';
import { Shield, Mail, Globe, Lock, KeyRound, AlertOctagon, Cpu, Link2, Paperclip } from 'lucide-react';
import { evaluateSecurityPosture } from '../utils/securityEvaluation.js';

const RISK_TEXT_TONE = {
  emerald: 'text-cyber-emerald',
  sky: 'text-cyber-sky',
  amber: 'text-amber-400',
  rose: 'text-rose-400',
};

const SIGNAL_LABELS = {
  brand_display_name_spoofing: 'Brand Display-Name Spoofing',
  display_name_embedded_email: 'Embedded Email in Display Name',
  lookalike_sender_domain: 'Lookalike / Typosquat Domain',
  punycode_sender_domain: 'Punycode Sender Domain (xn--)',
  homoglyph_sender_domain: 'Unicode Homoglyph Domain',
  suspicious_sender_tld: 'High-Risk Sender TLD',
  anchor_href_domain_mismatch: 'Link Text vs. Href Mismatch',
  executable_or_data_uri: 'Executable / Data URI Link',
  open_redirect_url: 'Open-Redirect Link Pattern',
  ip_literal_url: 'Raw IP Address URL',
  credential_at_symbol_in_url: 'Credential @ Trick in URL',
  punycode_idn_url: 'Punycode Link Domain',
  url_shortener_detected: 'URL Shortener Detected',
  suspicious_link_tld: 'High-Risk Link TLD',
  zero_width_obfuscation: 'Zero-Width Unicode Obfuscation',
  double_extension_attachment: 'Double-Extension Attachment',
  risky_attachment: 'Risky Attachment Type',
  multi_urgency_pressure: 'Urgency / Pressure Language',
  high_link_density: 'High Link Count',
};

export default function AnalysisResultCard({ data }) {
  if (!data) return null;

  const { email_metadata: meta = {}, security_vectors: vectors = {} } = data;
  const dns = vectors.dns_infrastructure || {};
  const posture = evaluateSecurityPosture(data);
  const mlSignals = Array.isArray(vectors.ml_signals) ? vectors.ml_signals : [];
  const headerAnomalies = Array.isArray(vectors.header_anomalies) ? vectors.header_anomalies : [];
  const attachmentNames = Array.isArray(meta.attachment_names) ? meta.attachment_names : [];
  const authResults = vectors.auth_results || {};

  const StatusBadge = ({ active, warn }) => (
    <div
      className={`px-2.5 py-0.5 text-[10px] font-mono rounded border ${
        active
          ? 'border-cyber-emerald/50 bg-cyber-emerald/10 text-cyber-emerald'
          : warn
          ? 'border-amber-500/50 bg-amber-500/10 text-amber-400'
          : 'border-rose-500/50 bg-rose-500/10 text-rose-400'
      }`}
    >
      {active ? 'VALIDATED' : warn ? 'UNAVAILABLE' : 'MISSING'}
    </div>
  );

  return (
    <div className="cyber-border bg-cyber-panel/90 backdrop-blur-sm rounded-xl p-6 md:p-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1a1a1a] pb-4">
        <h3 className="text-lg md:text-xl font-bold flex items-center gap-2.5 text-white tracking-tight">
          <Shield className="w-5 h-5 text-cyber-sky" />
          ANALYSIS SUMMARY
        </h3>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-[10px] text-neutral-400 bg-[#050505] border border-[#1f1f1f] px-2.5 py-1 rounded inline-flex items-center gap-1">
            <Link2 className="w-3 h-3 text-cyber-sky" /> {meta.links_count ?? 0} LINKS
          </span>
          <span className="font-mono text-[10px] text-neutral-400 bg-[#050505] border border-[#1f1f1f] px-2.5 py-1 rounded inline-flex items-center gap-1">
            <Paperclip className="w-3 h-3 text-cyber-emerald" /> {meta.attachments_count ?? 0} FILES
          </span>
          <span className="font-mono text-[10px] text-neutral-500 bg-[#050505] border border-[#1f1f1f] px-2.5 py-1 rounded">
            {vectors.ml_model || 'tfidf_multinomial_nb'}
          </span>
        </div>
      </div>

      {/* Email Context Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border border-[#1a1a1a] bg-[#060606] rounded-lg p-4 space-y-1">
          <p className="text-cyber-muted text-[10px] font-mono uppercase tracking-wider">Subject Line</p>
          <p className="font-medium text-sm text-cyber-white break-words">
            {meta.subject_line || '(No subject)'}
          </p>
        </div>

        <div className="border border-[#1a1a1a] bg-[#060606] rounded-lg p-4 space-y-1">
          <p className="text-cyber-muted text-[10px] font-mono uppercase tracking-wider">Sender Identity</p>
          <p className="font-mono text-xs text-neutral-300 break-all">
            {meta.sender_raw || 'Unknown sender'}
          </p>
        </div>

        <div className="border border-[#1a1a1a] bg-[#060606] rounded-lg p-4 space-y-1">
          <p className="text-cyber-muted text-[10px] font-mono uppercase tracking-wider">Parsed Domain</p>
          <p className="font-mono text-sm text-cyber-white">
            {meta.parsed_domain || 'UNKNOWN'}
          </p>
        </div>

        <div className="border border-[#1a1a1a] bg-[#060606] rounded-lg p-4 space-y-1">
          <p className="text-cyber-muted text-[10px] font-mono uppercase tracking-wider">Composite Risk &amp; ML Score</p>
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <span className={`font-mono font-bold text-sm ${RISK_TEXT_TONE[posture.tone] || 'text-cyber-emerald'}`}>
              {posture.threatLevel} ({posture.riskIndex}%)
            </span>
            <span className="font-mono text-xs text-neutral-500">
              · NLP Risk: {posture.mlPercent}%
            </span>
          </div>
        </div>
      </div>

      {/* DNS & Cryptographic Authentication Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="border border-[#1a1a1a] bg-[#060606] rounded-lg p-4 flex flex-col items-center text-center gap-2">
          <Globe className="w-4 h-4 text-cyber-sky" />
          <span className="text-[10px] font-mono text-cyber-muted uppercase">MX Record</span>
          <StatusBadge active={Boolean(dns.has_valid_mx)} warn={Boolean(dns.dns_lookup_error)} />
          <span className="text-[10px] font-mono text-neutral-500">
            {dns.has_valid_mx ? 'Mail exchanger active' : 'No MX found'}
          </span>
        </div>

        <div className="border border-[#1a1a1a] bg-[#060606] rounded-lg p-4 flex flex-col items-center text-center gap-2">
          <Lock className="w-4 h-4 text-cyber-emerald" />
          <span className="text-[10px] font-mono text-cyber-muted uppercase">SPF</span>
          <StatusBadge active={Boolean(dns.spf_string)} warn={Boolean(dns.dns_lookup_error)} />
          <span className="text-[10px] font-mono text-neutral-500">
            {dns.spf_policy ? `Policy: ${dns.spf_policy}` : authResults.spf ? `Header: ${authResults.spf}` : 'Not published'}
          </span>
        </div>

        <div className="border border-[#1a1a1a] bg-[#060606] rounded-lg p-4 flex flex-col items-center text-center gap-2">
          <Mail className="w-4 h-4 text-cyber-sky" />
          <span className="text-[10px] font-mono text-cyber-muted uppercase">DMARC</span>
          <StatusBadge active={Boolean(dns.dmarc_string)} warn={Boolean(dns.dns_lookup_error)} />
          <span className="text-[10px] font-mono text-neutral-500">
            {dns.dmarc_policy ? `Policy: p=${dns.dmarc_policy}` : authResults.dmarc ? `Header: ${authResults.dmarc}` : 'Not published'}
          </span>
        </div>

        <div className="border border-[#1a1a1a] bg-[#060606] rounded-lg p-4 flex flex-col items-center text-center gap-2">
          <KeyRound className="w-4 h-4 text-cyber-emerald" />
          <span className="text-[10px] font-mono text-cyber-muted uppercase">DKIM</span>
          <StatusBadge active={Boolean(vectors.dkim_present)} />
          <span className="text-[10px] font-mono text-neutral-500">
            {authResults.dkim ? `Header: ${authResults.dkim}` : vectors.dkim_present ? 'Signature present' : 'No signature'}
          </span>
        </div>
      </div>

      {/* ML Signals & Header Anomalies (if any) */}
      {(mlSignals.length > 0 || headerAnomalies.length > 0) && (
        <div className="border border-amber-500/30 bg-amber-500/5 rounded-lg p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-400">
            <AlertOctagon className="w-4 h-4" />
            DETECTED SECURITY SIGNALS
          </div>
          <div className="flex flex-wrap gap-2">
            {mlSignals.map((sig) => (
              <span
                key={sig}
                className="inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-1 rounded bg-rose-500/10 border border-rose-500/30 text-rose-300"
              >
                <Cpu className="w-3 h-3" /> {SIGNAL_LABELS[sig] || sig}
              </span>
            ))}
            {headerAnomalies.map((anom) => (
              <span
                key={anom}
                className="inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300"
              >
                {anom}
              </span>
            ))}
          </div>
          {attachmentNames.length > 0 && (
            <p className="font-mono text-[11px] text-neutral-400 pt-1">
              Attachments: {attachmentNames.join(', ')}
            </p>
          )}
        </div>
      )}

      {/* Raw DNS Policy Strings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="border border-[#1a1a1a] bg-[#050505] rounded-lg p-3.5">
          <p className="text-[10px] font-mono text-neutral-500 uppercase mb-1.5">Raw SPF TXT Record</p>
          <p className="font-mono text-[11px] text-neutral-300 break-all leading-relaxed">
            {dns.spf_string || (dns.dns_lookup_error ? 'DNS lookup failed or timed out.' : 'No SPF record published.')}
          </p>
        </div>
        <div className="border border-[#1a1a1a] bg-[#050505] rounded-lg p-3.5">
          <p className="text-[10px] font-mono text-neutral-500 uppercase mb-1.5">Raw DMARC TXT Record</p>
          <p className="font-mono text-[11px] text-neutral-300 break-all leading-relaxed">
            {dns.dmarc_string || (dns.dns_lookup_error ? 'DNS lookup failed or timed out.' : 'No DMARC record published.')}
          </p>
        </div>
      </div>
    </div>
  );
}
