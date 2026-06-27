import React from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle, RefreshCw, Mail } from 'lucide-react';
import { setTokenSuccess, setAuthFailure, executeLivePipeline } from '../../Slice/authSlice.js';

export default function AuthCard() {
  const dispatch = useDispatch();
  const { token, loading } = useSelector((state) => state.auth);

  const login = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      dispatch(setTokenSuccess(tokenResponse.access_token));
    },
    onError: (err) => {
      dispatch(setAuthFailure(`Identity verification failed: ${err.error_description || 'Unknown'}`));
    },
    scope: 'https://www.googleapis.com/auth/gmail.readonly',
  });

  const triggerAnalysis = () => {
    if (!token) return;
    // Dispatching the AsyncThunk directly passing the acquired token context
    dispatch(executeLivePipeline(token));
  };

  return (
    <div className="bg-slate-850 p-6 rounded-xl border border-slate-800 h-fit space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-200">Context Authorization</h2>
        <p className="text-xs text-slate-400 mt-1">Acquire transient session capabilities via OAuth endpoints.</p>
      </div>

      {!token ? (
        <button 
          onClick={() => login()}
          className="w-full py-3 px-4 bg-sky-600 hover:bg-sky-500 active:bg-sky-700 text-white font-semibold rounded-lg shadow-md transition-all cursor-pointer text-sm tracking-wide"
        >
          Authorize Identity Layer
        </button>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 bg-emerald-950/30 border border-emerald-800/40 p-3 rounded-lg text-sm">
            <CheckCircle className="h-4 w-4 shrink-0" />
            <span className="font-medium">Handshake Verified</span>
          </div>
          
          <button 
            onClick={triggerAnalysis}
            disabled={loading}
            className={`w-full py-3 px-4 text-white font-semibold rounded-lg text-sm tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer ${
              loading ? 'bg-slate-700 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 shadow-md'
            }`}
          >
            {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            {loading ? 'Processing Models...' : 'Ingest & Trigger Core Analysis'}
          </button>
        </div>
      )}
    </div>
  );
}