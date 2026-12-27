import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Trophy, Award, Loader2, Clock, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import LeaderboardPodium from '../components/LeaderboardPodium';
import TopicIcon from '../components/TopicIcon';
import { TOPICS, getTopicBySlug } from '../data/topics';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { formatDuration, formatDateShort, getInitials } from '../lib/format';

export default function TopicLeaderboardPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const topic = getTopicBySlug(slug) || TOPICS[0];

  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);

  useEffect(() => {
    if (!supabase || !topic) return;
    setLoading(true);
    supabase
      .from('v_topic_leaderboard_ranked')
      .select('*')
      .eq('topic_id', topic.id)
      .order('rank', { ascending: true })
      .then(({ data }) => {
        setRows(data || []);
      })
      .finally(() => setLoading(false));
  }, [topic]);

  const myRow = rows.find((r) => r.student_id === user?.id);

  return (
    <div className="min-h-screen quest-bg quest-grid-pattern text-white pb-16">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-yellow-300 mb-1">
              <Trophy className="w-4 h-4" /> Topic-Wise Leaderboard
            </div>
            <h1 className="text-3xl sm:text-4xl font-display font-bold">{topic.name}</h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Ranked by highest valid score, with fastest completion time as tie-breaker. Live database records only.
            </p>
          </div>
          <div className="flex gap-2.5">
            <Link to="/leaderboard/overall" className="btn-quest glass-card border border-white/20 px-4 py-2.5 text-xs sm:text-sm text-white">
              <Award className="w-4 h-4 text-yellow-300" /> Overall Ranks
            </Link>
            <Link to={`/topic/${topic.slug}/learn`} className="btn-quest btn-quest-primary px-4 py-2.5 text-xs sm:text-sm">
              Play This Topic
            </Link>
          </div>
        </div>

        {/* 11-Topic Selector Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-6">
          {TOPICS.map((t) => {
            const active = t.id === topic.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => navigate(`/leaderboard/topic/${t.slug}`)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                  active
                    ? 'text-white shadow-lg ring-2 ring-white/40'
                    : 'glass-card text-slate-300 hover:bg-white/15'
                }`}
                style={active ? { backgroundColor: t.color } : undefined}
              >
                <TopicIcon name={t.icon} className="w-3.5 h-3.5" />
                {t.shortName}
              </button>
            );
          })}
        </div>

        {/* Current Student Highlight Banner */}
        {myRow && (
          <div className="mb-6 p-4 rounded-2xl bg-violet-600/25 border border-violet-400/40 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-yellow-300" />
              <span className="text-sm font-bold">
                Your position in <strong>{topic.name}</strong>: <span className="text-yellow-300 font-display text-lg ml-1">Rank #{myRow.rank}</span>
              </span>
            </div>
            <div className="text-xs font-bold text-slate-200 flex items-center gap-4">
              <span>{myRow.best_score_points} pts</span>
              <span>{myRow.best_correct_answers}/{myRow.total_questions} correct</span>
              <span>{formatDuration(myRow.best_time_seconds)}</span>
            </div>
          </div>
        )}

        {loading ? (
          <div className="glass-card-strong rounded-3xl p-16 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-yellow-300 mx-auto mb-3" />
            <p className="text-slate-300">Loading live rankings...</p>
          </div>
        ) : rows.length === 0 ? (
          <div className="glass-card-strong rounded-3xl p-12 text-center border border-white/15">
            <Trophy className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <h2 className="text-2xl font-display font-bold text-white mb-2">No Scores Yet — Be Rank #1!</h2>
            <p className="text-slate-300 text-sm mb-6">
              Complete Learn, Practice, and the Final Quiz for <strong>{topic.name}</strong> to claim the Gold medal!
            </p>
            <Link to={`/topic/${topic.slug}/learn`} className="btn-quest btn-quest-gold px-7 py-3 text-sm">
              Start {topic.shortName} Now
            </Link>
          </div>
        ) : (
          <>
            <LeaderboardPodium rows={rows} mode="topic" />

            <div className="glass-card-strong rounded-3xl border border-white/15 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-white/6 text-[11px] uppercase tracking-wider text-slate-300">
                    <tr>
                      <th className="py-3.5 px-4">Rank</th>
                      <th className="py-3.5 px-4">Student</th>
                      <th className="py-3.5 px-4 text-right">Points</th>
                      <th className="py-3.5 px-4 text-center">Correct</th>
                      <th className="py-3.5 px-4 text-center">Time</th>
                      <th className="py-3.5 px-4 text-center">Attempts</th>
                      <th className="py-3.5 px-4 text-right">Achieved</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {rows.map((r) => {
                      const isMe = r.student_id === user?.id;
                      return (
                        <tr
                          key={r.student_id}
                          className={`transition ${isMe ? 'bg-violet-500/20 font-bold' : 'hover:bg-white/5'}`}
                        >
                          <td className="py-3.5 px-4 font-display font-bold text-base">
                            {r.rank === 1 ? '🥇 #1' : r.rank === 2 ? '🥈 #2' : r.rank === 3 ? '🥉 #3' : `#${r.rank}`}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2.5">
                              <div
                                className="w-8 h-8 rounded-lg flex items-center justify-center font-display font-bold text-xs text-white shrink-0"
                                style={{ backgroundColor: r.avatar_color || '#8b5cf6' }}
                              >
                                {getInitials(r.student_name)}
                              </div>
                              <div>
                                <div className="text-white font-bold flex items-center gap-1.5">
                                  {r.student_name}
                                  {isMe && (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-yellow-300 text-indigo-950 font-extrabold">
                                      YOU
                                    </span>
                                  )}
                                </div>
                                {r.school_name && <div className="text-[11px] text-slate-400">{r.school_name}</div>}
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right font-display font-bold text-yellow-300 text-base">
                            {r.best_score_points}
                          </td>
                          <td className="py-3.5 px-4 text-center text-emerald-300 font-bold">
                            {r.best_correct_answers}/{r.total_questions}
                          </td>
                          <td className="py-3.5 px-4 text-center text-cyan-200">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {formatDuration(r.best_time_seconds)}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-center text-slate-300">{r.attempts_count}</td>
                          <td className="py-3.5 px-4 text-right text-slate-400 text-xs">{formatDateShort(r.achieved_at)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
