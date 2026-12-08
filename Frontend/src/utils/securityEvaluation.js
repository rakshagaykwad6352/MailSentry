export const SIGNAL_LABELS = {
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

export const TONE_CLASSES = {
  emerald: {
    text: 'text-emerald-400',
    bg: 'bg-emerald-400/10',
    border: 'border-emerald-400/40',
    dot: 'bg-emerald-400',
    hex: '#34d399',
  },
  sky: {
    text: 'text-sky-400',
    bg: 'bg-sky-400/10',
    border: 'border-sky-400/40',
    dot: 'bg-sky-400',
    hex: '#38bdf8',
  },
  amber: {
    text: 'text-amber-400',
    bg: 'bg-amber-400/10',
    border: 'border-amber-400/40',
    dot: 'bg-amber-400',
    hex: '#fbbf24',
  },
  rose: {
    text: 'text-rose-400',
    bg: 'bg-rose-400/10',
    border: 'border-rose-400/40',
    dot: 'bg-rose-400',
    hex: '#fb7185',
  },
};

/**
 * Normalizes SPF/DMARC policy strings into a 0-100 strength score and concise label.
 */
export function getAuthPillarMetrics(analysisResult) {
  const vectors = analysisResult?.security_vectors || {};
  const dns = vectors.dns_infrastructure || {};
  const authResults = vectors.auth_results || {};

  const hasMx = Boolean(dns.has_valid_mx);
  const hasSpf = Boolean(dns.spf_string);
  const hasDmarc = Boolean(dns.dmarc_string);
  const hasDkim = Boolean(vectors.dkim_present);
  const lookupErr = Boolean(dns.dns_lookup_error);

  let spfStrength = 0;
  if (hasSpf) {
    if (dns.spf_policy === 'allow_all') spfStrength = 20;
    else if (dns.spf_policy === 'neutral') spfStrength = 50;
    else if (dns.spf_policy === 'softfail') spfStrength = 85;
    else if (dns.spf_policy === 'hardfail') spfStrength = 100;
    else spfStrength = 75;
  }

  let dmarcStrength = 0;
  if (hasDmarc) {
    if (dns.dmarc_policy === 'reject') dmarcStrength = 100;
    else if (dns.dmarc_policy === 'quarantine') dmarcStrength = 70;
    else if (dns.dmarc_policy === 'none') dmarcStrength = 20;
    else dmarcStrength = 40;
  }

  return {
    mx: {
      present: hasMx,
      warn: lookupErr,
      strength: hasMx ? 100 : 0,
      headerResult: null,
      policyLabel: hasMx ? 'MX Active' : lookupErr ? 'Resolver Timeout' : 'No MX',
    },
    spf: {
      present: hasSpf,
      warn: lookupErr,
      strength: spfStrength,
      headerResult: authResults.spf || null,
      policyLabel: dns.spf_policy || (authResults.spf ? `hdr:${authResults.spf}` : 'Unpublished'),
    },
    dmarc: {
      present: hasDmarc,
      warn: lookupErr,
      strength: dmarcStrength,
      headerResult: authResults.dmarc || null,
      policyLabel: dns.dmarc_policy ? `p=${dns.dmarc_policy}` : authResults.dmarc ? `hdr:${authResults.dmarc}` : 'Unpublished',
    },
    dkim: {
      present: hasDkim,
      warn: false,
      strength: hasDkim ? 100 : 0,
      headerResult: authResults.dkim || null,
      policyLabel: authResults.dkim ? `hdr:${authResults.dkim}` : hasDkim ? 'Signed' : 'Unsigned',
    },
  };
}

/**
 * Evaluates overall email security posture from backend ML, DNS, link, and header telemetry.
 * Returns normalized risk index (0-100), threat tier, UI tone, and concise summary.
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
  const dnsPenalty =
    (hasMx ? 0 : 35) +
    (hasSpf ? 0 : 25) +
    (hasDmarc ? 0 : 20) +
    weakPolicyPenalty;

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

  const details = [`NLP ${mlPercent}%`];
  if (missingDns.length > 0) {
    details.push(`Missing ${missingDns.join('/')}`);
  } else if (dns.dns_lookup_error) {
    details.push('DNS resolver timeout');
  } else if (policyNotes.length > 0) {
    details.push(policyNotes[0]);
  } else {
    details.push('MX/SPF/DMARC verified');
  }

  if (mlSignals.length > 0) {
    details.push(`${mlSignals.length} ML signal${mlSignals.length > 1 ? 's' : ''}`);
  }
  if (headerAnomalies.length > 0) {
    details.push(`${headerAnomalies.length} header anomal${headerAnomalies.length > 1 ? 'ies' : 'y'}`);
  }

  if (riskIndex === 0) {
    return {
      riskIndex,
      mlPercent,
      missingDns,
      threatLevel: 'MINIMAL',
      statusTag: 'SECURE_ENV // STATUS_OK',
      headline: 'Sender & Payload Integrity Verified',
      summary: `${details.join(' · ')} — zero phishing vectors detected.`,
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
      headline: 'Minor Telemetry Advisory',
      summary: `${details.join(' · ')} — low-severity policy gap observed.`,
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
      headline: 'Authentication or Signal Warning',
      summary: `${details.join(' · ')} — inspect links and sender alignment.`,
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
    headline: 'High-Confidence Phishing Risk',
    summary: `${details.join(' · ')} — do not trust links or attachments.`,
    tone: 'rose',
    icon: '✕',
  };
}

/**
 * Downloads the active analysis JSON payload as a formatted report file.
 */
export function downloadAnalysisJson(analysisResult) {
  if (!analysisResult) return;
  const domain = analysisResult?.email_metadata?.parsed_domain || 'scan';
  const msgId = analysisResult?.email_metadata?.id || Date.now();
  const blob = new Blob([JSON.stringify(analysisResult, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `mailsentry-${domain}-${msgId}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

