import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useGoogleLogin } from '@react-oauth/google';
import { CheckCircle, RefreshCw, Mail, LogOut, ShieldCheck } from 'lucide-react';
import {
  setTokenSuccess,
  setAuthFailure,
  executeLivePipeline,
  clearAuthSession,
} from '../../store/authSlice.js';

function getColdStartStage(elapsedSec) {
  if (elapsedSec < 4) return 'Dispatching OAuth token to FastAPI gateway...';
  if (elapsedSec < 12) return 'Fetching MIME payload & running NLP + DNS probes...';
  if (elapsedSec < 30) return 'Waking Render worker instance (cold start)...';
  return 'Awaiting cold-start handshake completion (timeout 65s)...';
}

export default function AuthCard() {
  const dispatch = useDispatch();
  const { token, loading, selectedMessageId } = useSelector((state) => state.auth);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!loading) {
      setElapsedSec(0);
      return undefined;
    }
    const start = Date.now();
    const timer = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - start) / 1000));
    }, 500);
    return () => clearInterval(timer);
  }, [loading]);

  const login = useGoogleLogin({
    onSuccess: (res) => {
      dispatch(setTokenSuccess(res.access_token));
      dispatch(executeLivePipeline(res.access_token));
    },
    onError: (err) =>
      dispatch(
        setAuthFailure(`OAuth error: ${err.error_description || 'Authorization cancelled'}`)
      ),
    scope: 'https://www.googleapis.com/auth/gmail.readonly',
  });

  const progressPct = loading ? Math.min(95, 12 + elapsedSec * 2.2) : 0;

  return (
    <div className="bg-[#0a0a0a]/90 backdrop-blur-md cyber-border rounded-xl p-5 h-fit space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-cyber-white tracking-wider uppercase">
            Context Authorization
          </h2>
          <p className="text-[11px] text-cyber-muted mt-1 font-mono leading-relaxed">
            Transient read-only Gmail scope via OAuth 2.0.
          </p>
        </div>
        <ShieldCheck className={`w-4 h-4 shrink-0 ${token ? 'text-emerald-400' : 'text-sky-400'}`} />
      </div>

      {!token ? (
        <button
          type="button"
          onClick={() => login()}
          className="w-full py-3.5 rounded-lg bg-cyber-bg border border-cyber-sky text-cyber-sky hover:bg-cyber-sky hover:text-cyber-bg transition-all duration-300 font-bold tracking-widest cursor-pointer text-xs uppercase"
        >
          Connect Google OAuth
        </button>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-emerald-400 bg-emerald-400/10 border border-emerald-400/40 px-3 py-2 rounded-lg text-[11px] font-mono">
            <span className="flex items-center gap-2 font-bold tracking-wider">
              <CheckCircle className="h-3.5 w-3.5 shrink-0" />
              SESSION ACTIVE
            </span>
            <span className="text-[10px] text-emerald-300/80">READ-ONLY</span>
          </div>

          <button
            type="button"
            onClick={() =>
              dispatch(
                executeLivePipeline({
                  token,
                  messageId: selectedMessageId || null,
                  forceRefresh: true,
                })
              )
            }
            disabled={loading}
            className={`w-full py-3 rounded-lg font-bold tracking-widest text-xs uppercase border transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
              loading
                ? 'bg-cyber-panel border-neutral-700 text-neutral-400'
                : 'bg-cyber-bg border-emerald-400 text-emerald-400 hover:bg-emerald-400 hover:text-[#050505]'
            }`}
          >
            {loading ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Mail className="h-3.5 w-3.5" />
            )}
            {loading
              ? 'Scanning Live Telemetry...'
              : selectedMessageId
              ? 'Re-Scan Active Email'
              : 'Scan Latest Email'}
          </button>

          {loading && (
            <div className="space-y-2 rounded-lg border border-[#181818] bg-[#050505] p-3">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-sky-400 animate-pulse">PIPELINE RUNNING</span>
                <span className="text-neutral-500">{elapsedSec}s / 65s</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#141414] overflow-hidden">
                <div
                  className="h-full rounded-full bg-linear-to-r from-sky-400 to-emerald-400 transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="text-[10px] font-mono text-neutral-400 leading-relaxed">
                {getColdStartStage(elapsedSec)}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => dispatch(clearAuthSession())}
            disabled={loading}
            className="w-full py-2.5 rounded-lg text-[11px] font-mono tracking-wider border border-[#1f1f1f] text-neutral-400 hover:border-rose-400/50 hover:text-rose-400 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 uppercase"
          >
            <LogOut className="h-3.5 w-3.5" />
            Disconnect Session
          </button>
        </div>
      )}
    </div>
  );
}
