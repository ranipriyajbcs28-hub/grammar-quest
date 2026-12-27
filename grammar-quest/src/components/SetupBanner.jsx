import React from 'react';
import { Database, KeyRound, MailCheck, Terminal } from 'lucide-react';

export default function SetupBanner() {
  return (
    <div className="min-h-screen quest-bg quest-grid-pattern flex items-center justify-center p-4 md:p-8">
      <div className="max-w-2xl w-full glass-card-strong rounded-3xl p-6 md:p-10 shadow-2xl border border-yellow-400/30">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-yellow-400/15 border border-yellow-300/30 text-yellow-200 text-xs font-bold uppercase tracking-wider mb-5">
          <Database className="w-4 h-4" />
          Supabase Connection Required
        </div>
        <h1 className="text-3xl md:text-4xl font-display font-bold bg-gradient-to-r from-yellow-300 via-pink-300 to-cyan-300 bg-clip-text text-transparent mb-3">
          GRAMMAR QUEST – Spin, Learn &amp; Win!
        </h1>
        <p className="text-slate-300 text-sm md:text-base leading-relaxed mb-6">
          This application uses <strong>real Supabase Authentication, PostgreSQL Leaderboards, Admin RBAC, and Resend Email Notifications</strong> — no fake logins or hardcoded scores. Please connect your environment variables to launch.
        </p>

        <div className="space-y-3 mb-6">
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/10">
            <KeyRound className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5" />
            <div className="text-sm">
              <div className="font-bold text-white">1. Create a Supabase project &amp; run SQL scripts</div>
              <div className="text-slate-400">
                Execute <code className="text-cyan-200">supabase/schema.sql</code> followed by <code className="text-cyan-200">supabase/seed.sql</code> in the Supabase SQL Editor.
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/10">
            <Terminal className="w-5 h-5 text-fuchsia-300 shrink-0 mt-0.5" />
            <div className="text-sm">
              <div className="font-bold text-white">2. Add your environment variables</div>
              <div className="text-slate-400">
                Copy <code className="text-fuchsia-200">.env.example</code> to <code className="text-fuchsia-200">.env</code> (and Vercel Project Settings) with <code className="text-fuchsia-200">VITE_SUPABASE_URL</code>, <code className="text-fuchsia-200">VITE_SUPABASE_ANON_KEY</code>, <code className="text-fuchsia-200">SUPABASE_SERVICE_ROLE_KEY</code>, and <code className="text-fuchsia-200">RESEND_API_KEY</code>.
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/10">
            <MailCheck className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
            <div className="text-sm">
              <div className="font-bold text-white">3. Admin &amp; Leaderboard Alerts</div>
              <div className="text-slate-400">
                Only <code className="text-emerald-200">rekhaganesh2008@gmail.com</code> is seeded in <code className="text-emerald-200">public.admin_users</code> and receives leaderboard rank-update emails.
              </div>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-400 bg-slate-950/60 border border-white/10 rounded-xl p-4 font-mono">
          <div>VITE_SUPABASE_URL=https://your-project-ref.supabase.co</div>
          <div>VITE_SUPABASE_ANON_KEY=your-anon-public-key</div>
          <div className="mt-2 text-slate-500"># Restart Vite (`npm run dev`) or redeploy on Vercel after saving.</div>
        </div>
      </div>
    </div>
  );
}
