import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import {
  Chart,
  RadarController,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from 'chart.js';
import { evaluateSecurityPosture, getAuthPillarMetrics } from '../utils/securityEvaluation.js';

Chart.register(RadarController, RadialLinearScale, PointElement, LineElement, Filler, Tooltip);

const CHART_PALETTE = {
  emerald: { fill: 'rgba(52, 211, 153, 0.2)', border: '#34d399', point: '#38bdf8' },
  sky: { fill: 'rgba(56, 189, 248, 0.2)', border: '#38bdf8', point: '#34d399' },
  amber: { fill: 'rgba(245, 158, 11, 0.2)', border: '#f59e0b', point: '#fbbf24' },
  rose: { fill: 'rgba(244, 63, 94, 0.22)', border: '#f43f5e', point: '#fb7185' },
};

export default function ThreatChart({ data: overrideData = null }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  const storeResult = useSelector((state) => state.auth.analysisResult);
  const activeResult = overrideData || storeResult;

  useEffect(() => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (chartRef.current) chartRef.current.destroy();

    const vectors = activeResult?.security_vectors || {};
    const dns = vectors.dns_infrastructure || {};
    const posture = evaluateSecurityPosture(activeResult);
    const pillars = getAuthPillarMetrics(activeResult);
    const palette = CHART_PALETTE[posture.tone] || CHART_PALETTE.sky;

    const mlRisk = Math.min(Math.max(Number(vectors.linguistic_ml_risk || 0), 0), 1);
    const linguisticSafety = Math.round((1 - mlRisk) * 100);

    chartRef.current = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: [
          'Linguistic Safety',
          'MX Stability',
          'SPF Validation',
          'DMARC Policy',
          'DKIM Header',
        ],
        datasets: [
          {
            label: 'Integrity Score (%)',
            data: [
              linguisticSafety,
              pillars.mx.strength,
              pillars.spf.strength,
              pillars.dmarc.strength,
              pillars.dkim.strength,
            ],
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
            backgroundColor: '#0a0a0a',
            borderColor: '#1f1f1f',
            borderWidth: 1,
            titleFont: { family: 'JetBrains Mono', size: 11 },
            bodyFont: { family: 'JetBrains Mono', size: 11 },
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
                return `${context.label}: ${context.raw}%`;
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
  }, [activeResult]);

  return (
    <div className="w-full h-75 relative">
      <canvas ref={canvasRef} />
    </div>
  );
}
