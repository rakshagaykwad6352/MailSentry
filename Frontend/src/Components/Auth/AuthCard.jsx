import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useGoogleLogin } from '@react-oauth/google';
import { CheckCircle, RefreshCw, Mail, LogOut } from 'lucide-react';
import { setTokenSuccess, setAuthFailure, executeLivePipeline, clearAuthSession } from '../../Slice/authSlice.js';

export default function AuthCard() {
  const dispatch = useDispatch();
  const { token, loading } = useSelector((state) => state.auth);

  //used for the Google OAuth login flow, requesting the Gmail readonly scope for demonstration purposes
  const login = useGoogleLogin({
    onSuccess: (res) => dispatch(setTokenSuccess(res.access_token)),
    onError: (err) => dispatch(setAuthFailure(`OAuth error: ${err.error_description || 'Authorization cancelled'}`)),
    scope: 'https://www.googleapis.com/auth/gmail.readonly',
  });

  return (
    <div className="bg-cyber-panel border border-[#1f1f1f] rounded-xl p-6 h-fit space-y-5">
      <div>
        <h2 className="text-base font-bold text-cyber-white tracking-wider uppercase">Context Authorization</h2>
        <p className="text-xs text-cyber-muted mt-1.5 font-mono leading-relaxed">
          Acquire transient read-only Gmail session capabilities via Google OAuth 2.0.
        </p>
      </div>

      {!token ? (
        <button
          type="button"
          onClick={() => login()}
          className="w-full py-3.5 rounded-lg bg-cyber-bg border border-cyber-sky text-cyber-sky hover:bg-cyber-sky hover:text-cyber-bg transition-all duration-300 font-bold tracking-widest cursor-pointer text-xs uppercase"
        >
          Authorize Identity Layer
        </button>
      ) : (
        <div className="space-y-3.5">
          <div className="flex items-center gap-2.5 text-cyber-emerald bg-cyber-emerald/10 border border-cyber-emerald/40 px-3.5 py-2.5 rounded-lg text-xs font-mono">
            <CheckCircle className="h-4 w-4 shrink-0" />
            <span className="font-bold tracking-wider">HANDSHAKE VERIFIED</span>
          </div>

          <button
            type="button"
            onClick={() => dispatch(executeLivePipeline(token))}
            disabled={loading}
            className={`w-full py-3.5 rounded-lg font-bold tracking-widest text-xs uppercase border transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
              loading
                ? 'bg-cyber-panel border-cyber-muted text-cyber-muted'
                : 'bg-cyber-bg border-cyber-emerald text-cyber-emerald hover:bg-cyber-emerald hover:text-cyber-bg'
            }`}
          >
            {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            {loading ? 'Analyzing Latest Inbox Email...' : 'Trigger Core Analysis'}
          </button>

          {loading && (
            <p className="text-[11px] font-mono text-neutral-500 text-center">
              If the Render API was idle, initial cold start may take up to 30–60s.
            </p>
          )}

          <button
            type="button"
            onClick={() => dispatch(clearAuthSession())}
            disabled={loading}
            className="w-full py-2.5 rounded-lg text-xs font-mono tracking-wider border border-[#242424] text-neutral-400 hover:border-rose-500/50 hover:text-rose-400 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 uppercase"
          >
            <LogOut className="h-3.5 w-3.5" />
            Disconnect / Re-Authenticate
          </button>
        </div>
      )}
    </div>
  );
}
