import React from 'react';
import { Shield, Mail, Globe, Lock } from 'lucide-react';

export default function AnalysisResultCard({ data }) {
  if (!data) return null;
  const { email_metadata, security_vectors } = data;
  const dns = security_vectors.dns_infrastructure;

  const StatusBadge = ({ active, label }) => (
    <div className={`px-2 py-1 text-[10px] font-mono border ${active ? 'border-cyber-emerald text-cyber-emerald' : 'border-red-500 text-red-500'}`}>
      {active ? 'VALIDATED' : 'FAILED'}
    </div>
  );

  return (
    <div className="cyber-border bg-cyber-panel p-6">
      <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
        <Shield className="text-cyber-sky" /> ANALYSIS SUMMARY
      </h3>
      
      {/* Metadata Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="space-y-1">
          <p className="text-cyber-muted text-xs uppercase">Sender Domain</p>
          <p className="font-mono text-cyber-white">{email_metadata.parsed_domain}</p>
        </div>
        <div className="space-y-1">
          <p className="text-cyber-muted text-xs uppercase">Risk Level</p>
          <p className={`font-mono ${security_vectors.linguistic_ml_risk > 0.5 ? 'text-red-500' : 'text-cyber-emerald'}`}>
            {security_vectors.linguistic_ml_risk > 0.5 ? 'HIGH RISK' : 'LOW RISK'}
          </p>
        </div>
      </div>

      {/* DNS Checks */}
      <div className="grid grid-cols-3 gap-4">
        <div className="cyber-border p-3 flex flex-col items-center gap-2">
            <Globe className="w-4 h-4 text-cyber-muted" />
            <span className="text-[10px] text-cyber-muted">MX RECORD</span>
            <StatusBadge active={dns.has_valid_mx} />
        </div>
        <div className="cyber-border p-3 flex flex-col items-center gap-2">
            <Lock className="w-4 h-4 text-cyber-muted" />
            <span className="text-[10px] text-cyber-muted">SPF</span>
            <StatusBadge active={!!dns.spf_string} />
        </div>
        <div className="cyber-border p-3 flex flex-col items-center gap-2">
            <Mail className="w-4 h-4 text-cyber-muted" />
            <span className="text-[10px] text-cyber-muted">DMARC</span>
            <StatusBadge active={!!dns.dmarc_string} />
        </div>
      </div>
    </div>
  );
}