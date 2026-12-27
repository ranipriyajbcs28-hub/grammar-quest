import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Target, Trophy, CheckCircle2, Lock, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import TopicIcon from '../components/TopicIcon';
import { TOPICS } from '../data/topics';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

export default function TopicsPage() {
  const { user } = useAuth();
  const [progressMap, setProgressMap] = useState({});
  const [bestMap, setBestMap] = useState({});

  useEffect(() => {
    if (!supabase || !user) return;
    Promise.all([
      supabase.from('topic_progress').select('*').eq('student_id', user.id),
      supabase.from('v_topic_leaderboard_ranked').select('*').eq('student_id', user.id),
    ]).then(([pRes, bRes]) => {
      const pm = {};
      (pRes.data || []).forEach((r) => (pm[r.topic_id] = r));
      setProgressMap(pm);

      const bm = {};
      (bRes.data || []).forEach((r) => (bm[r.topic_id] = r));
      setBestMap(bm);
    });
  }, [user]);

  return (
    <div className="min-h-screen quest-bg quest-grid-pattern text-white pb-16">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-display font-bold mb-2">All 11 Grammar Topics</h1>
          <p className="text-slate-300 text-sm sm:text-base">
            Complete each topic in order: <strong>Learn → Practice → Final Quiz</strong> to earn points and unlock its leaderboard rank!
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {TOPICS.map((topic) => {
            const p = progressMap[topic.id];
            const b = bestMap[topic.id];
            const learnDone = Boolean(p?.learn_completed);
            const practiceDone = Boolean(p?.practice_completed);

            return (
              <div
                key={topic.id}
                className="glass-card-strong rounded-3xl p-5 border border-white/15 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg"
                      style={{ backgroundColor: topic.color }}
                    >
                      <TopicIcon name={topic.icon} className="w-6 h-6" />
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                        topic.isTextbookBased
                          ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
                          : 'bg-sky-500/15 border-sky-400/30 text-sky-200'
                      }`}
                    >
                      {topic.isTextbookBased ? 'Textbook Glossary' : 'SSLC Syllabus'}
                    </span>
                  </div>

                  <h2 className="font-display font-bold text-xl text-white mb-1">{topic.name}</h2>
                  <p className="text-xs text-slate-300 leading-relaxed mb-4">{topic.description}</p>

                  <div className="space-y-2 mb-5">
                    <Link
                      to={`/topic/${topic.slug}/learn`}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 text-xs font-bold transition"
                    >
                      <span className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-violet-300" />
                        Dashboard 1: Learn
                      </span>
                      {learnDone ? <CheckCircle2 className="w-4 h-4 text-emerald-300" /> : <ArrowRight className="w-3.5 h-3.5 text-slate-400" />}
                    </Link>

                    <Link
                      to={learnDone ? `/topic/${topic.slug}/practice` : `/topic/${topic.slug}/learn`}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-bold transition ${
                        learnDone
                          ? 'bg-white/8 hover:bg-white/15 border-white/10 text-white'
                          : 'bg-white/4 border-white/5 text-slate-500'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Target className="w-4 h-4 text-cyan-300" />
                        Dashboard 2: Practice (10 Qs)
                      </span>
                      {practiceDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                      ) : !learnDone ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </Link>

                    <Link
                      to={
                        learnDone && practiceDone
                          ? `/topic/${topic.slug}/quiz`
                          : learnDone
                          ? `/topic/${topic.slug}/practice`
                          : `/topic/${topic.slug}/learn`
                      }
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-bold transition ${
                        learnDone && practiceDone
                          ? 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-400/30 text-yellow-200'
                          : 'bg-white/4 border-white/5 text-slate-500'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-yellow-300" />
                        Dashboard 3: Final Quiz (15 Qs)
                      </span>
                      {b ? (
                        <span className="text-emerald-300">{b.best_score_points} pts</span>
                      ) : !(learnDone && practiceDone) ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5" />
                      )}
                    </Link>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                  <Link to={`/leaderboard/topic/${topic.slug}`} className="font-bold text-yellow-300 hover:underline">
                    View Topic Leaderboard
                  </Link>
                  <span className="text-slate-400 font-bold">{b ? `Rank #${b.rank}` : 'Unranked'}</span>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
