/**
 * Evaluates overall email security posture from backend ML, DNS, link, and header telemetry.
 * Returns normalized risk index (0-100), threat tier, UI tone, and human-readable summary.
 */
export function evaluateSecurityPosture(analysisResult) {
  const vectors = analysisResult?.security_vectors || {};
  const dns = vectors.dns_infrastructure || {};

  const rawRisk = Number(vectors.linguistic_ml_risk ?? 0);
  const mlRisk = Number.isFinite(rawRisk) ? Math.min(Math.max(rawRisk, 0), 1) : 0;
  const mlPercent = Math.round(mlRisk * 100);

  const hasMx = Boolean(dns.has_valid_mx);
  const hasSpf = Boolean(dns.spf_string);
  const hasDmarc = Boolean(dns.dmarc_string);
  const spfPolicy = dns.spf_policy || null;
  const dmarcPolicy = dns.dmarc_policy || null;

  const missingDns = [
    !hasMx && 'MX',
    !hasSpf && 'SPF',
    !hasDmarc && 'DMARC',
  ].filter(Boolean);

  let weakPolicyPenalty = 0;
  const policyNotes = [];
  if (hasSpf && spfPolicy === 'allow_all') {
    weakPolicyPenalty += 35;
    policyNotes.push('SPF uses permissive +all');
  } else if (hasSpf && spfPolicy === 'neutral') {
    weakPolicyPenalty += 15;
    policyNotes.push('SPF uses neutral ?all');
  }
  if (hasDmarc && dmarcPolicy === 'none') {
    weakPolicyPenalty += 14;
    policyNotes.push('DMARC is monitor-only (p=none)');
  }

  const mlSignals = Array.isArray(vectors.ml_signals) ? vectors.ml_signals : [];
  const headerAnomalies = Array.isArray(vectors.header_anomalies) ? vectors.header_anomalies : [];

  const anomalyPenalty = Math.min(headerAnomalies.length * 15, 35);
  const dnsPenalty = (hasMx ? 0 : 35) + (hasSpf ? 0 : 25) + (hasDmarc ? 0 : 20) + weakPolicyPenalty;
  const riskIndex = Math.min(
    100,
    Math.round(
      Math.max(
        mlPercent,
        dnsPenalty + anomalyPenalty,
        mlPercent * 0.65 + dnsPenalty * 0.5 + anomalyPenalty * 0.5
      )
    )
  );

  const details = [`NLP risk: ${mlPercent}%`];
  if (missingDns.length > 0) {
    details.push(`Missing DNS records: ${missingDns.join(', ')}`);
  } else if (dns.dns_lookup_error) {
    details.push('DNS lookup encountered transient resolver errors');
  } else if (policyNotes.length > 0) {
    details.push(policyNotes.join(', '));
  } else {
    details.push('MX, SPF, and DMARC policies verified');
  }

  if (mlSignals.length > 0) {
    details.push(`Threat signals: ${mlSignals.length}`);
  }
  if (headerAnomalies.length > 0) {
    details.push(`Header anomalies: ${headerAnomalies.length}`);
  }

  if (riskIndex === 0) {
    return {
      riskIndex,
      mlPercent,
      missingDns,
      threatLevel: 'MINIMAL',
      statusTag: 'SECURE_ENV // STATUS_OK',
      headline: 'Ecosystem Integrity Confirmed',
      summary: `Live pipeline diagnostics passed with no detected anomalies. ${details.join(' · ')}.`,
      tone: 'emerald',
      icon: '✓',
    };
  }

  if (riskIndex < 30) {
    return {
      riskIndex,
      mlPercent,
      missingDns,
      threatLevel: 'LOW',
      statusTag: 'ADVISORY_ENV // LOW_RISK',
      headline: 'Minor Security Advisory',
      summary: `Low-severity signals observed during this cycle. ${details.join(' · ')}.`,
      tone: 'sky',
      icon: '!',
    };
  }

  if (riskIndex < 65) {
    return {
      riskIndex,
      mlPercent,
      missingDns,
      threatLevel: 'MODERATE',
      statusTag: 'WARN_ENV // ANOMALY_FLAGGED',
      headline: 'Security Anomalies Detected',
      summary: `Authentication gaps or suspicious indicators require review. ${details.join(' · ')}.`,
      tone: 'amber',
      icon: '⚠',
    };
  }

  return {
    riskIndex,
    mlPercent,
    missingDns,
    threatLevel: 'CRITICAL',
    statusTag: 'ALERT_ENV // CRITICAL_RISK',
    headline: 'High-Risk Threat Detected',
    summary: `Severe phishing indicators or critical authentication failures found. ${details.join(' · ')}.`,
    tone: 'rose',
    icon: '✕',
  };
}
