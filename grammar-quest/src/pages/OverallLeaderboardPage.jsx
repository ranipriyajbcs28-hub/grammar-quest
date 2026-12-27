import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Trophy, Loader2, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import LeaderboardPodium from '../components/LeaderboardPodium';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { getInitials } from '../lib/format';

function getTier(points, completed) {
  if (completed >= 11 && points >= 1450) return { label: 'Legend', cls: 'bg-yellow-400/20 text-yellow-200 border-yellow-300/30' };
  if (points >= 900) return { label: 'Champion', cls: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/30' };
  if (points >= 450) return { label: 'Scholar', cls: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/30' };
  return { label: 'Explorer', cls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30' };
}

export default function OverallLeaderboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);

  useEffect(() => {
    if (!supabase) return;
    setLoading(true);
    supabase
      .from('v_overall_leaderboard_ranked')
      .select('*')
      .order('rank', { ascending: true })
      .then(({ data }) => {
        setRows(data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const myRow = rows.find((r) => r.student_id === user?.id);

  return (
    <div className="min-h-screen quest-bg quest-grid-pattern text-white pb-16">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-yellow-300 mb-1">
              <Award className="w-4 h-4" /> Overall Leaderboard
            </div>
            <h1 className="text-3xl sm:text-4xl font-display font-bold">Grammar Quest Champions</h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Calculated from each student’s best valid quiz score across all 11 topics (max 1,650 points).
            </p>
          </div>
          <Link to="/leaderboard/topic/synonym" className="btn-quest glass-card border border-white/20 px-4 py-2.5 text-xs sm:text-sm text-white">
            <Trophy className="w-4 h-4 text-yellow-300" /> Topic Leaderboards
          </Link>
        </div>

        {myRow && (
          <div className="mb-6 p-4 rounded-2xl bg-violet-600/25 border border-violet-400/40 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-yellow-300" />
              <span className="text-sm font-bold">
                Your Overall Rank: <span className="text-yellow-300 font-display text-lg ml-1">#{myRow.rank}</span>
              </span>
            </div>
            <div className="text-xs font-bold text-slate-200 flex items-center gap-4">
              <span>{myRow.total_points} pts</span>
              <span>{myRow.topics_completed} / 11 topics</span>
              <span>{Number(myRow.average_accuracy || 0).toFixed(1)}% avg</span>
            </div>
          </div>
        )}

        {loading ? (
          <div className="glass-card-strong rounded-3xl p-16 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-yellow-300 mx-auto mb-3" />
            <p className="text-slate-300">Calculating live overall rankings...</p>
          </div>
        ) : rows.length === 0 ? (
          <div className="glass-card-strong rounded-3xl p-12 text-center border border-white/15">
            <Award className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <h2 className="text-2xl font-display font-bold text-white mb-2">Leaderboard Waiting for Its First Champion!</h2>
            <p className="text-slate-300 text-sm mb-6">
              Spin the wheel and finish your first Final Round Quiz to appear on the global rankings.
            </p>
            <Link to="/dashboard" className="btn-quest btn-quest-gold px-7 py-3 text-sm">
              Spin the Wheel Now
            </Link>
          </div>
        ) : (
          <>
            <LeaderboardPodium rows={rows} mode="overall" />

            <div className="glass-card-strong rounded-3xl border border-white/15 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-white/6 text-[11px] uppercase tracking-wider text-slate-300">
                    <tr>
                      <th className="py-3.5 px-4">Rank</th>
                      <th className="py-3.5 px-4">Student</th>
                      <th className="py-3.5 px-4 text-right">Total Points</th>
                      <th className="py-3.5 px-4 text-center">Topics Completed</th>
                      <th className="py-3.5 px-4 text-center">Avg Accuracy</th>
                      <th className="py-3.5 px-4 text-center">Tier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {rows.map((r) => {
                      const isMe = r.student_id === user?.id;
                      const tier = getTier(r.total_points, r.topics_completed);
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
                            {r.total_points}
                          </td>
                          <td className="py-3.5 px-4 text-center text-emerald-300 font-bold">
                            {r.topics_completed} / 11
                          </td>
                          <td className="py-3.5 px-4 text-center text-cyan-200 font-bold">
                            {Number(r.average_accuracy || 0).toFixed(1)}%
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${tier.cls}`}>
                              {tier.label}
                            </span>
                          </td>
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
