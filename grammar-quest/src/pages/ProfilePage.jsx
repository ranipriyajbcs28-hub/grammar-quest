import React, { useState, useEffect } from 'react';
import { User, School, GraduationCap, Mail, CheckCircle2, AlertCircle, Loader2, Save } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useSound } from '../context/SoundContext';
import { getInitials, formatDateShort } from '../lib/format';

const AVATAR_COLORS = ['#8B5CF6', '#EC4899', '#EF4444', '#F97316', '#10B981', '#06B6D4', '#3B82F6', '#D946EF'];

export default function ProfilePage() {
  const { profile, isAdmin, updateProfile } = useAuth();
  const { sound } = useSound();

  const [form, setForm] = useState({
    full_name: '',
    student_class: '10th Standard',
    school_name: '',
    avatar_color: '#8B5CF6',
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        student_class: profile.student_class || '10th Standard',
        school_name: profile.school_name || '',
        avatar_color: profile.avatar_color || '#8B5CF6',
      });
    }
  }, [profile]);

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    if (form.full_name.trim().length < 2) {
      setErr('Name must be at least 2 characters long.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile(form);
      sound.playStageComplete();
      setMsg('Your profile has been saved!');
    } catch (error) {
      setErr(error?.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen quest-bg quest-grid-pattern text-white pb-16">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-8">
        <div className="glass-card-strong rounded-3xl p-6 sm:p-8 border border-white/15">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 mb-7 pb-6 border-b border-white/10">
            <div
              className="w-20 h-20 rounded-3xl flex items-center justify-center font-display font-bold text-3xl text-white shadow-xl border-2 border-white/30 shrink-0"
              style={{ backgroundColor: form.avatar_color }}
            >
              {getInitials(form.full_name)}
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">{profile?.full_name}</h1>
              <p className="text-sm text-slate-300 flex items-center gap-1.5 mt-0.5">
                <Mail className="w-4 h-4 text-cyan-300" /> {profile?.email}
              </p>
              <div className="flex flex-wrap gap-2 mt-2 text-xs font-bold">
                <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-slate-200">
                  Joined {formatDateShort(profile?.created_at)}
                </span>
                {isAdmin && (
                  <span className="px-2.5 py-0.5 rounded-full bg-fuchsia-500/25 border border-fuchsia-400/40 text-fuchsia-200">
                    Verified Administrator
                  </span>
                )}
              </div>
            </div>
          </div>

          {msg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> {msg}
            </div>
          )}
          {err && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> {err}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-1.5">
                Avatar Color
              </label>
              <div className="flex flex-wrap gap-2.5">
                {AVATAR_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, avatar_color: c }))}
                    className={`w-9 h-9 rounded-xl transition cursor-pointer ${
                      form.avatar_color === c ? 'ring-2 ring-white scale-110' : 'opacity-75 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c }}
                    aria-label={`Select color ${c}`}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-1.5">
                Student Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/8 border border-white/15 text-white focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-1.5">
                  Class
                </label>
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={form.student_class}
                    onChange={(e) => setForm((p) => ({ ...p, student_class: e.target.value }))}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/8 border border-white/15 text-white focus:outline-none focus:ring-2 focus:ring-violet-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-1.5">
                  School Name
                </label>
                <div className="relative">
                  <School className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={form.school_name}
                    onChange={(e) => setForm((p) => ({ ...p, school_name: e.target.value }))}
                    placeholder="Optional"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/8 border border-white/15 text-white focus:outline-none focus:ring-2 focus:ring-violet-400"
                  />
                </div>
              </div>
            </div>

            <button type="submit" disabled={saving} className="btn-quest btn-quest-primary px-7 py-3.5 text-sm mt-2">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Changes
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
