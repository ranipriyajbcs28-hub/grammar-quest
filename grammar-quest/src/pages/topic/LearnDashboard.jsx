import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  Star,
  ArrowLeft,
  ArrowRight,
  Target,
  Info,
  Loader2,
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import TopicIcon from '../../components/TopicIcon';
import { getTopicBySlug } from '../../data/topics';
import { useAuth } from '../../context/AuthContext';
import { useSound } from '../../context/SoundContext';
import { supabase } from '../../lib/supabase';

const STEPS = [
  { id: 'intro', label: 'Intro & Definition', icon: BookOpen },
  { id: 'rules', label: 'Grammar Rules', icon: Lightbulb },
  { id: 'examples', label: 'Solved Examples', icon: Star },
  { id: 'mistakes', label: 'Common Mistakes', icon: AlertTriangle },
  { id: 'remember', label: 'Exam Tips', icon: CheckCircle2 },
];

export default function LearnDashboard() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { sound } = useSound();
  const topic = getTopicBySlug(slug);

  const [loading, setLoading] = useState(true);
  const [material, setMaterial] = useState(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!topic || !supabase || !user) return;
    setLoading(true);
    setError('');
    setStepIdx(0);

    Promise.all([
      supabase.from('learning_materials').select('*').eq('topic_id', topic.id).maybeSingle(),
      supabase
        .from('topic_progress')
        .select('learn_completed, practice_completed')
        .eq('student_id', user.id)
        .eq('topic_id', topic.id)
        .maybeSingle(),
    ])
      .then(([matRes, progRes]) => {
        if (matRes.error) setError(matRes.error.message);
        setMaterial(matRes.data || null);
        setCompleted(Boolean(progRes.data?.learn_completed));
      })
      .finally(() => setLoading(false));
  }, [topic, user]);

  if (!topic) {
    return (
      <div className="min-h-screen quest-bg text-white flex flex-col items-center justify-center p-6">
        <h2 className="text-2xl font-display font-bold mb-3">Topic Not Found</h2>
        <Link to="/dashboard" className="btn-quest btn-quest-primary px-6 py-3">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const handleMarkCompleted = async () => {
    if (!supabase || !user) return;
    setSaving(true);
    setError('');
    const { error: upsertErr } = await supabase.from('topic_progress').upsert(
      {
        student_id: user.id,
        topic_id: topic.id,
        learn_completed: true,
        learn_completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'student_id,topic_id' }
    );
    setSaving(false);

    if (upsertErr) {
      setError(upsertErr.message);
      return;
    }

    setCompleted(true);
    sound.playStageComplete();
  };

  const currentStep = STEPS[stepIdx];

  return (
    <div className="min-h-screen quest-bg quest-grid-pattern text-white pb-16">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8">
        {/* Top Breadcrumb + Stage Pills */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-300 hover:text-white">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <span className="px-3 py-1.5 rounded-full bg-violet-600 text-white shadow">1. Learn</span>
            <Link
              to={completed ? `/topic/${topic.slug}/practice` : '#'}
              onClick={(e) => {
                if (!completed) {
                  e.preventDefault();
                  setError('Please click "Mark as Completed" first to unlock Practice Session!');
                }
              }}
              className={`px-3 py-1.5 rounded-full border ${
                completed ? 'bg-white/10 border-white/20 text-slate-200 hover:bg-white/20' : 'bg-white/5 border-white/10 text-slate-500 cursor-not-allowed'
              }`}
            >
              2. Practice
            </Link>
            <span className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-500">
              3. Final Quiz
            </span>
          </div>
        </div>

        {/* Topic Banner */}
        <div
          className="rounded-3xl p-6 sm:p-7 mb-6 border border-white/20 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{ background: `linear-gradient(135deg, ${topic.color}CC 0%, #1e1b4bEE 100%)` }}
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center shrink-0">
              <TopicIcon name={topic.icon} className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-yellow-200">
                Dashboard 1 – Learn • Topic #{topic.wheelOrder}
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-white leading-tight">{topic.name}</h1>
            </div>
          </div>
          {completed && (
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-500/25 border border-emerald-300/40 text-emerald-100 text-xs font-extrabold shrink-0">
              <CheckCircle2 className="w-4 h-4" /> Completed
            </span>
          )}
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="glass-card-strong rounded-3xl p-16 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-yellow-300 mx-auto mb-3" />
            <p className="text-slate-300">Loading learning dashboard...</p>
          </div>
        ) : !material ? (
          <div className="glass-card-strong rounded-3xl p-10 text-center">
            <p className="text-slate-300 mb-3">Learning material for this topic has not been seeded yet.</p>
            <p className="text-xs text-slate-400">Ask the admin to run <code>supabase/seed.sql</code> or add content in the Admin Dashboard.</p>
          </div>
        ) : (
          <>
            {/* Step Tabs */}
            <div className="flex flex-wrap gap-2 mb-5">
              {STEPS.map((s, idx) => {
                const Icon = s.icon;
                const active = idx === stepIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setStepIdx(idx);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg'
                        : 'glass-card text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {s.label}
                  </button>
                );
              })}
            </div>

            {/* Content Panel */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep.id}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.22 }}
                className="glass-card-strong rounded-3xl p-6 sm:p-8 border border-white/15 min-h-[300px]"
              >
                {currentStep.id === 'intro' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-xl font-display font-bold text-yellow-300 mb-2">Topic Introduction</h2>
                      <p className="text-slate-200 text-base leading-relaxed">{material.introduction}</p>
                    </div>
                    <div className="p-5 rounded-2xl bg-violet-500/15 border border-violet-400/30">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-violet-200 mb-1.5">
                        Simple Definition
                      </div>
                      <p className="text-white text-base sm:text-lg font-bold leading-relaxed">
                        {material.definition}
                      </p>
                    </div>
                    <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300">
                      <Info className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-cyan-200">
                          {material.is_textbook_based ? 'Textbook Reference Note: ' : 'Syllabus Attribution: '}
                        </span>
                        {material.source_attribution}
                      </div>
                    </div>
                  </div>
                )}

                {currentStep.id === 'rules' && (
                  <div className="space-y-4">
                    <h2 className="text-xl font-display font-bold text-yellow-300 mb-3">
                      Important Grammar Rules &amp; Explanations
                    </h2>
                    {(material.rules || []).map((rule, i) => (
                      <div key={i} className="p-4 rounded-2xl bg-white/6 border border-white/10">
                        <div className="flex items-center gap-2.5 mb-1.5">
                          <span className="w-7 h-7 rounded-lg bg-fuchsia-500/30 text-fuchsia-200 font-display font-bold text-sm flex items-center justify-center shrink-0">
                            {i + 1}
                          </span>
                          <h3 className="font-display font-bold text-base text-white">{rule.title}</h3>
                        </div>
                        <p className="text-slate-200 text-sm leading-relaxed pl-9">{rule.explanation}</p>
                      </div>
                    ))}
                  </div>
                )}

                {currentStep.id === 'examples' && (
                  <div className="space-y-4">
                    <h2 className="text-xl font-display font-bold text-yellow-300 mb-3">
                      Solved Examples (Exam-Oriented)
                    </h2>
                    <div className="grid sm:grid-cols-2 gap-3.5">
                      {(material.examples || []).map((ex, i) => (
                        <div key={i} className="p-4 rounded-2xl bg-white/6 border border-white/10">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-300 mb-1">
                            Example {i + 1}
                          </div>
                          <div className="text-sm font-bold text-white mb-2">{ex.prompt}</div>
                          <div className="text-xs sm:text-sm text-emerald-200 bg-emerald-500/12 border border-emerald-400/20 px-3 py-2 rounded-xl font-bold">
                            {ex.answer}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {currentStep.id === 'mistakes' && (
                  <div className="space-y-4">
                    <h2 className="text-xl font-display font-bold text-rose-300 mb-3">
                      Common Mistakes to Avoid in SSLC Exams
                    </h2>
                    {(material.common_mistakes || []).map((m, i) => (
                      <div key={i} className="p-4 rounded-2xl bg-white/6 border border-white/10 space-y-2.5">
                        <div className="text-sm text-rose-200 bg-rose-500/15 border border-rose-400/25 rounded-xl px-3.5 py-2.5">
                          <strong className="text-rose-300">✗ Wrong:</strong> {m.wrong}
                        </div>
                        <div className="text-sm text-emerald-200 bg-emerald-500/15 border border-emerald-400/25 rounded-xl px-3.5 py-2.5">
                          <strong className="text-emerald-300">✓ Right:</strong> {m.right}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {currentStep.id === 'remember' && (
                  <div className="space-y-5">
                    <h2 className="text-xl font-display font-bold text-yellow-300 mb-2">
                      Important Points to Remember
                    </h2>
                    <ul className="space-y-3">
                      {(material.remember_points || []).map((pt, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-400/10 border border-amber-300/25 text-sm sm:text-base text-slate-100"
                        >
                          <Star className="w-5 h-5 text-yellow-300 shrink-0 mt-0.5 fill-yellow-300/30" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="p-5 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="font-display font-bold text-lg text-white">
                          Ready for Practice?
                        </div>
                        <p className="text-xs text-emerald-100">
                          Mark this lesson as completed to unlock the 10-question Practice Session!
                        </p>
                      </div>
                      {!completed ? (
                        <button
                          type="button"
                          onClick={handleMarkCompleted}
                          disabled={saving}
                          className="btn-quest btn-quest-mint px-6 py-3 text-sm shrink-0"
                        >
                          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                          Mark as Completed
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigate(`/topic/${topic.slug}/practice`)}
                          className="btn-quest btn-quest-gold px-6 py-3 text-sm shrink-0"
                        >
                          <Target className="w-4 h-4" />
                          Go to Practice Session
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Prev / Next Navigation Footer */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => {
                  sound.playClick();
                  setStepIdx((i) => Math.max(0, i - 1));
                }}
                className="btn-quest glass-card border border-white/15 px-5 py-3 text-sm text-white disabled:opacity-40"
              >
                <ArrowLeft className="w-4 h-4" /> Previous
              </button>

              <div className="text-xs font-bold text-slate-400">
                Section {stepIdx + 1} of {STEPS.length}
              </div>

              {stepIdx < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setStepIdx((i) => Math.min(STEPS.length - 1, i + 1));
                  }}
                  className="btn-quest btn-quest-primary px-6 py-3 text-sm"
                >
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              ) : completed ? (
                <button
                  type="button"
                  onClick={() => navigate(`/topic/${topic.slug}/practice`)}
                  className="btn-quest btn-quest-gold px-6 py-3 text-sm"
                >
                  Start Practice <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleMarkCompleted}
                  disabled={saving}
                  className="btn-quest btn-quest-mint px-6 py-3 text-sm"
                >
                  <CheckCircle2 className="w-4 h-4" /> Mark as Completed
                </button>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
