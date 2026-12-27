import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, CheckCircle2, Clock, Loader2, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import TopicIcon from '../components/TopicIcon';
import { TOPICS } from '../data/topics';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { formatDuration, formatDateTime } from '../lib/format';

export default function ProgressPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [progressMap, setProgressMap] = useState({});
  const [bestMap, setBestMap] = useState({});
  const [attempts, setAttempts] = useState([]);

  useEffect(() => {
    if (!supabase || !user) return;
    setLoading(true);
    Promise.all([
      supabase.from('topic_progress').select('*').eq('student_id', user.id),
      supabase.from('v_topic_leaderboard_ranked').select('*').eq('student_id', user.id),
      supabase.from('quiz_attempts').select('*').eq('student_id', user.id).order('completed_at', { ascending: false }).limit(50),
    ])
      .then(([pRes, bRes, aRes]) => {
        const pm = {};
        (pRes.data || []).forEach((r) => (pm[r.topic_id] = r));
        setProgressMap(pm);

        const bm = {};
        (bRes.data || []).forEach((r) => (bm[r.topic_id] = r));
        setBestMap(bm);

        setAttempts(aRes.data || []);
      })
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="min-h-screen quest-bg quest-grid-pattern text-white pb-16">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-cyan-300 mb-1">
            <TrendingUp className="w-4 h-4" /> My Progress Report
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold">Topic Mastery &amp; Quiz History</h1>
        </div>

        {loading ? (
          <div className="glass-card-strong rounded-3xl p-16 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-cyan-300 mx-auto mb-3" />
            <p className="text-slate-300">Loading your progress...</p>
          </div>
        ) : (
          <>
            {/* Topic Progress Bars */}
            <section className="glass-card-strong rounded-3xl p-6 border border-white/15 space-y-4">
              <h2 className="font-display font-bold text-xl text-white">11 Topics Breakdown</h2>
              <div className="space-y-3">
                {TOPICS.map((t) => {
                  const p = progressMap[t.id];
                  const b = bestMap[t.id];
                  const acc = b ? Number(b.best_accuracy_percent) : 0;
                  return (
                    <div key={t.id} className="p-4 rounded-2xl bg-white/5 border border-white/10">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: t.color }}>
                            <TopicIcon name={t.icon} className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-display font-bold text-sm text-white">{t.name}</div>
                            <div className="flex items-center gap-2 text-[11px] text-slate-400">
                              <span className={p?.learn_completed ? 'text-emerald-300' : ''}>
                                Learn {p?.learn_completed ? '✓' : '○'}
                              </span>
                              <span className={p?.practice_completed ? 'text-emerald-300' : ''}>
                                Practice {p?.practice_completed ? `✓ (${p.practice_best_correct}/10)` : '○'}
                              </span>
                              <span className={b ? 'text-yellow-300' : ''}>
                                Quiz {b ? `${b.best_score_points}/150 pts (#${b.rank})` : '○'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <Link
                          to={`/topic/${t.slug}/learn`}
                          className="text-xs font-bold text-cyan-300 hover:underline flex items-center gap-1"
                        >
                          {b ? 'Practice Again' : 'Continue'} <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${acc}%`, backgroundColor: t.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Quiz Attempts History */}
            <section className="glass-card-strong rounded-3xl p-6 border border-white/15">
              <h2 className="font-display font-bold text-xl text-white mb-4">Valid Quiz Attempts History</h2>
              {attempts.length === 0 ? (
                <p className="text-sm text-slate-400 py-6 text-center">No final quiz attempts yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-white/6 text-[11px] uppercase tracking-wider text-slate-300">
                      <tr>
                        <th className="py-3 px-4">Topic</th>
                        <th className="py-3 px-4 text-center">Score</th>
                        <th className="py-3 px-4 text-center">Correct</th>
                        <th className="py-3 px-4 text-center">Accuracy</th>
                        <th className="py-3 px-4 text-center">Time</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8">
                      {attempts.map((a) => {
                        const topic = TOPICS.find((t) => t.id === a.topic_id);
                        return (
                          <tr key={a.id} className="hover:bg-white/5">
                            <td className="py-3 px-4 font-bold text-white">{topic?.name || `Topic #${a.topic_id}`}</td>
                            <td className="py-3 px-4 text-center font-display font-bold text-yellow-300">{a.score_points}</td>
                            <td className="py-3 px-4 text-center text-emerald-300">{a.correct_answers}/{a.total_questions}</td>
                            <td className="py-3 px-4 text-center text-cyan-200">{Number(a.accuracy_percent).toFixed(0)}%</td>
                            <td className="py-3 px-4 text-center text-slate-300">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" /> {formatDuration(a.time_taken_seconds)}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-center">
                              {a.is_best_score ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full">
                                  <CheckCircle2 className="w-3 h-3" /> Best
                                </span>
                              ) : (
                                <span className="text-[11px] text-slate-400">Practice retry</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right text-xs text-slate-400">{formatDateTime(a.completed_at)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
