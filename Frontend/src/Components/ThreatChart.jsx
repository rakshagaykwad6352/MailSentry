import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { Chart, RadarController, RadialLinearScale, PointElement, LineElement, Filler, Tooltip } from 'chart.js';
import { evaluateSecurityPosture } from '../utils/securityEvaluation.js';

Chart.register(RadarController, RadialLinearScale, PointElement, LineElement, Filler, Tooltip);

const CHART_PALETTE = {
  emerald: { fill: 'rgba(52, 211, 153, 0.2)', border: '#34d399', point: '#38bdf8' },
  sky: { fill: 'rgba(56, 189, 248, 0.2)', border: '#38bdf8', point: '#34d399' },
  amber: { fill: 'rgba(245, 158, 11, 0.2)', border: '#f59e0b', point: '#fbbf24' },
  rose: { fill: 'rgba(244, 63, 94, 0.22)', border: '#f43f5e', point: '#fb7185' },
};

function scoreSpf(dns) {
  if (!dns.spf_string) return 0;
  if (dns.spf_policy === 'allow_all') return 20;
  if (dns.spf_policy === 'neutral') return 50;
  return 100;
}

function scoreDmarc(dns) {
  if (!dns.dmarc_string) return 0;
  if (dns.dmarc_policy === 'none' || dns.dmarc_policy === 'unspecified') return 50;
  return 100;
}

export default function ThreatChart() {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  const { analysisResult } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (chartRef.current) chartRef.current.destroy();

    const vectors = analysisResult?.security_vectors || {};
    const dns = vectors.dns_infrastructure || {};
    const posture = evaluateSecurityPosture(analysisResult);
    const palette = CHART_PALETTE[posture.tone] || CHART_PALETTE.sky;

    const mlRisk = Math.min(Math.max(Number(vectors.linguistic_ml_risk || 0), 0), 1);
    const linguisticSafety = Math.round((1 - mlRisk) * 100);
    const mxStatus = dns.has_valid_mx ? 100 : 0;
    const spfStatus = scoreSpf(dns);
    const dmarcStatus = scoreDmarc(dns);
    const dkimStatus = vectors.dkim_present ? 100 : 0;

    chartRef.current = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: ['Linguistic Safety', 'MX Stability', 'SPF Validation', 'DMARC Policy', 'DKIM Header'],
        datasets: [
          {
            label: 'Integrity Score (%)',
            data: [linguisticSafety, mxStatus, spfStatus, dmarcStatus, dkimStatus],
            backgroundColor: palette.fill,
            borderColor: palette.border,
            pointBackgroundColor: palette.point,
            pointBorderColor: '#050505',
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => {
                if (context.dataIndex === 0) {
                  return `Linguistic Safety: ${context.raw}% (NLP Risk: ${Math.round(mlRisk * 100)}%)`;
                }
                if (context.dataIndex === 2 && dns.spf_policy) {
                  return `SPF Validation: ${context.raw}% (${dns.spf_policy})`;
                }
                if (context.dataIndex === 3 && dns.dmarc_policy) {
                  return `DMARC Policy: ${context.raw}% (p=${dns.dmarc_policy})`;
                }
                return `${context.label}: ${context.raw === 100 ? 'VERIFIED (100%)' : 'MISSING / UNVERIFIED (0%)'}`;
              },
            },
          },
        },
        scales: {
          r: {
            min: 0,
            max: 100,
            angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
            grid: { color: 'rgba(255, 255, 255, 0.1)', circular: true },
            pointLabels: { color: '#a3a3a3', font: { family: 'JetBrains Mono', size: 10 } },
            ticks: { display: false, stepSize: 25 },
          },
        },
      },
    });

    return () => {
      if (chartRef.current) chartRef.current.destroy();
    };
  }, [analysisResult]);

  return (
    <div className="w-full h-75 relative">
      <canvas ref={canvasRef} />
    </div>
  );
}
