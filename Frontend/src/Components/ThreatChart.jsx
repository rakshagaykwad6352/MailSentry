import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { Chart, RadarController, RadialLinearScale, PointElement, LineElement, Filler, Tooltip } from 'chart.js';

Chart.register(RadarController, RadialLinearScale, PointElement, LineElement, Filler, Tooltip);

export default function ThreatChart() {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  const { analysisResult } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (chartRef.current) chartRef.current.destroy();

    // Map incoming live data telemetry arrays natively from Redux parameters
    const vectors = analysisResult?.security_vectors || {};
    const dns = vectors.dns_infrastructure || {};
    
    const mlRisk = (vectors.linguistic_ml_risk || 0) * 100;
    const mxStatus = dns.has_valid_mx ? 100 : 0;
    const spfStatus = dns.spf_string ? 100 : 0;
    const dmarcStatus = dns.dmarc_string ? 100 : 0;

    chartRef.current = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: ['Linguistic ML Risk', 'MX Stability', 'SPF Validation', 'DMARC Parameters'],
        datasets: [{
          data: [mlRisk, mxStatus, spfStatus, dmarcStatus],
          backgroundColor: 'rgba(56, 189, 248, 0.2)',
          borderColor: '#38bdf8',
          pointBackgroundColor: '#34d399',
          pointBorderColor: '#050505',
          borderWidth: 2,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          r: {
            angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
            grid: { color: 'rgba(255, 255, 255, 0.1)', circular: true },
            pointLabels: { color: '#737373', font: { family: 'JetBrains Mono', size: 10 } },
            ticks: { display: false, max: 100, min: 0 }
          }
        }
      }
    });

    return () => { if (chartRef.current) chartRef.current.destroy(); };
  }, [analysisResult]);

  return (
    <div className="w-full h-75 relative">
      <canvas ref={canvasRef} />
    </div>
  );
}