import React from 'react';
import { Globe, Lock, Mail, KeyRound, ArrowLeftRight, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { getAuthPillarMetrics } from '../utils/securityEvaluation.js';

function PillarTile({ title, icon: Icon, metric }) {
  const statusBadge = metric.present
    ? metric.strength >= 70
      ? { label: 'PASS', cls: 'text-emerald-400 border-emerald-400/40 bg-emerald-400/10' }
      : { label: 'WEAK', cls: 'text-amber-400 border-amber-400/40 bg-amber-400/10' }
    : metric.warn
    ? { label: 'TIMEOUT', cls: 'text-amber-400 border-amber-400/40 bg-amber-400/10' }
    : { label: 'MISSING', cls: 'text-rose-400 border-rose-400/40 bg-rose-400/10' };

  const barColor =
    metric.strength >= 70
      ? 'bg-emerald-400'
      : metric.strength >= 40
      ? 'bg-amber-400'
      : metric.strength > 0
      ? 'bg-rose-400'
      : 'bg-neutral-800';

  return (
    <div className="border border-[#181818] bg-[#050505] rounded-lg p-3.5 flex flex-col justify-between gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span className="font-mono text-xs font-bold text-white uppercase">{title}</span>
        </div>
        <span className={`font-mono text-[10px] px-2 py-0.5 rounded border ${statusBadge.cls}`}>
          {statusBadge.label}
        </span>
      </div>

      {/* Policy Strength Meter */}
      <div className="space-y-1.5">
        <div className="h-1.5 w-full rounded-full bg-[#141414] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${barColor}`}
            style={{ width: `${metric.strength}%` }}
          />
        </div>
        <div className="flex items-center justify-between font-mono text-[10px] text-neutral-400">
          <span className="truncate">{metric.policyLabel}</span>
          <span className="text-neutral-500 shrink-0">{metric.strength}%</span>
        </div>
      </div>
    </div>
  );
}

export default function FourPillarMatrix({ data }) {
  if (!data) return null;

  const meta = data.email_metadata || {};
  const pillars = getAuthPillarMetrics(data);

  const parsedDomain = (meta.parsed_domain || '').toLowerCase();
  const replyToDomain = (meta.reply_to_domain || '').toLowerCase();
  const returnPathDomain = (meta.return_path_domain || '').toLowerCase();

  const replyMismatch = Boolean(replyToDomain && parsedDomain && replyToDomain !== parsedDomain);
  const returnPathMismatch = Boolean(returnPathDomain && parsedDomain && returnPathDomain !== parsedDomain);

  return (
    <div className="border border-[#1f1f1f] bg-[#0a0a0a]/90 backdrop-blur-md rounded-xl p-5 flex flex-col justify-between gap-4 h-full">
      <div className="flex items-center justify-between border-b border-[#181818] pb-3">
        <div>
          <h3 className="text-base font-bold text-white tracking-tight uppercase">
            4-Pillar Auth Matrix
          </h3>
          <p className="font-mono text-[11px] text-neutral-500">
            DNS &amp; cryptographic enforcement strength
          </p>
        </div>
        <span className="font-mono text-[10px] px-2 py-1 rounded bg-[#050505] border border-[#1f1f1f] text-neutral-400">
          {parsedDomain || 'UNKNOWN'}
        </span>
      </div>

      {/* 2x2 Pillar Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <PillarTile title="MX" icon={Globe} metric={pillars.mx} />
        <PillarTile title="SPF" icon={Lock} metric={pillars.spf} />
        <PillarTile title="DMARC" icon={Mail} metric={pillars.dmarc} />
        <PillarTile title="DKIM" icon={KeyRound} metric={pillars.dkim} />
      </div>

      {/* Domain Alignment Strip */}
      <div className="border-t border-[#181818] pt-3 space-y-2">
        <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 uppercase">
          <span className="inline-flex items-center gap-1.5">
            <ArrowLeftRight className="w-3 h-3 text-sky-400" />
            Domain Alignment
          </span>
          {replyMismatch || returnPathMismatch ? (
            <span className="text-amber-400 inline-flex items-center gap-1 font-bold">
              <AlertTriangle className="w-3 h-3" /> MISMATCH
            </span>
          ) : (
            <span className="text-emerald-400 inline-flex items-center gap-1 font-bold">
              <CheckCircle2 className="w-3 h-3" /> ALIGNED
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
          <div
            className={`px-2.5 py-2 rounded border truncate ${
              replyMismatch
                ? 'border-amber-400/50 bg-amber-400/10 text-amber-300'
                : 'border-[#181818] bg-[#050505] text-neutral-400'
            }`}
            title={replyToDomain || parsedDomain || 'None'}
          >
            <span className="text-[9px] text-neutral-500 block">REPLY-TO</span>
            {replyToDomain || (parsedDomain ? `${parsedDomain} (default)` : '—')}
          </div>
          <div
            className={`px-2.5 py-2 rounded border truncate ${
              returnPathMismatch
                ? 'border-amber-400/50 bg-amber-400/10 text-amber-300'
                : 'border-[#181818] bg-[#050505] text-neutral-400'
            }`}
            title={returnPathDomain || parsedDomain || 'None'}
          >
            <span className="text-[9px] text-neutral-500 block">RETURN-PATH</span>
            {returnPathDomain || (parsedDomain ? `${parsedDomain} (default)` : '—')}
          </div>
        </div>
      </div>
    </div>
  );
}
