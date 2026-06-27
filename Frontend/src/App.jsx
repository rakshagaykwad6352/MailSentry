import React from 'react';
import { useSelector } from 'react-redux';
import { AlertTriangle } from 'lucide-react';
import Header from './Components/Layout/Header.jsx';
import AuthCard from './Components/Auth/AuthCard.jsx';
import TelemetryStream from './Components/Terminal/TelemetryStream.jsx';

export default function App() {
  const errorState = useSelector((state) => state.auth.error);

  // Safely converts complex nested thunk error payload configurations into readable strings
  const renderErrorMessage = () => {
    if (!errorState) return null;
    if (typeof errorState === 'object') {
      return errorState.message || `Error Status Code: ${errorState.status}`;
    }
    return errorState;
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased p-8">
      <Header />

      {errorState && (
        <div className="bg-amber-950/50 border border-amber-700/60 text-amber-200 p-4 rounded-lg mb-6 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
          <p className="text-sm font-medium">{renderErrorMessage()}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <AuthCard />
        <TelemetryStream />
      </div>
    </div>
  );
}