import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SetupBanner from './SetupBanner';

export function ProtectedRoute({ children }) {
  const { user, loading, isConfigured } = useAuth();
  const location = useLocation();

  if (!isConfigured) {
    return <SetupBanner />;
  }

  if (loading) {
    return (
      <div className="min-h-screen quest-bg flex flex-col items-center justify-center gap-3 text-white">
        <Loader2 className="w-10 h-10 animate-spin text-yellow-300" />
        <p className="font-display text-lg text-slate-200">Loading your quest...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

export function AdminRoute({ children }) {
  const { user, isAdmin, loading, isConfigured } = useAuth();
  const location = useLocation();

  if (!isConfigured) {
    return <SetupBanner />;
  }

  if (loading) {
    return (
      <div className="min-h-screen quest-bg flex flex-col items-center justify-center gap-3 text-white">
        <Loader2 className="w-10 h-10 animate-spin text-fuchsia-300" />
        <p className="font-display text-lg text-slate-200">Verifying administrator role...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen quest-bg flex items-center justify-center p-4">
        <div className="max-w-md w-full glass-card-strong rounded-3xl p-8 text-center border border-rose-500/30">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-500/15 flex items-center justify-center mb-4">
            <ShieldAlert className="w-8 h-8 text-rose-400" />
          </div>
          <h2 className="text-2xl font-display font-bold text-white mb-2">Access Restricted</h2>
          <p className="text-slate-300 text-sm mb-6">
            This Admin Dashboard is restricted strictly to the authorized administrator account verified in the database.
          </p>
          <a href="/dashboard" className="btn-quest btn-quest-primary px-6 py-3 text-sm">
            Back to Student Dashboard
          </a>
        </div>
      </div>
    );
  }

  return children;
}
