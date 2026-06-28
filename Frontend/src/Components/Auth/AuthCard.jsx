import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useGoogleLogin } from '@react-oauth/google';
import { CheckCircle, RefreshCw, Mail } from 'lucide-react';
import { setTokenSuccess, setAuthFailure, executeLivePipeline } from '../../Slice/authSlice.js';

export default function AuthCard() {
  const dispatch = useDispatch();
  const { token, loading } = useSelector((state) => state.auth);

  //used for the Google OAuth login flow, requesting the Gmail readonly scope for demonstration purposes
  const login = useGoogleLogin({
    onSuccess: (res) => dispatch(setTokenSuccess(res.access_token)),
    onError: (err) => dispatch(setAuthFailure(`OAuth error: ${err.error_description}`)),
    scope: 'https://www.googleapis.com/auth/gmail.readonly',
  });

  return (
    <div className="cyber-border bg-cyber-panel p-6 rounded-none h-fit space-y-6">
      <div>
        <h2 className="text-lg font-bold text-cyber-white tracking-widest">CONTEXT AUTHORIZATION</h2>
        <p className="text-xs text-cyber-muted mt-1 font-mono">ACQUIRE TRANSIENT SESSION CAPABILITIES VIA OAUTH.</p>
      </div>

      {!token ? (
        <button
          onClick={() => login()}
          className="w-full py-4 bg-cyber-bg border border-cyber-sky text-cyber-sky hover:bg-cyber-sky hover:text-cyber-bg transition-all duration-300 font-bold tracking-widest cursor-pointer text-sm"
        >
          AUTHORIZE IDENTITY LAYER
        </button>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-cyber-emerald bg-cyber-emerald/10 border border-cyber-emerald p-3 rounded-none text-sm font-mono">
            <CheckCircle className="h-4 w-4 shrink-0" />
            <span className="font-bold">HANDSHAKE VERIFIED</span>
          </div>

          <button
            onClick={() => dispatch(executeLivePipeline(token))}
            disabled={loading}
            className={`w-full py-4 font-bold tracking-widest border transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
              loading ? 'bg-cyber-panel border-cyber-muted text-cyber-muted' : 'bg-cyber-bg border-cyber-emerald text-cyber-emerald hover:bg-cyber-emerald hover:text-cyber-bg'
            }`}
          >
            {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            {loading ? 'PROCESSING...' : 'TRIGGER CORE ANALYSIS'}
          </button>
        </div>
      )}
    </div>
  );
}