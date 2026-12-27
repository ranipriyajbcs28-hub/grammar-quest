import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Trophy,
  Star,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  History,
  ArrowRight,
  Lock,
  Loader2,
  Play,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import SpinningWheel from '../components/SpinningWheel';
import TopicIcon from '../components/TopicIcon';
import { useAuth } from '../context/AuthContext';
import { useSound } from '../context/SoundContext';
import { supabase } from '../lib/supabase';
import { TOPICS } from '../data/topics';
import { formatDateTime } from '../lib/format';

export default function DashboardPage() {
  const { user, profile } = useAuth();
  const { sound } = useSound();
  const navigate = useNavigate();
  const wheelSectionRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [overallRow, setOverallRow] = useState(null);
  const [progressMap, setProgressMap] = useState({});
  const [topicBestMap, setTopicBestMap] = useState({});
  const [spinHistory, setSpinHistory] = useState([]);

  const fetchDashboardData = useCallback(async () => {
    if (!supabase || !user) return;
    setLoading(true);
    try {
      const [overallRes, progressRes, topicLbRes, spinRes] = await Promise.all([
        supabase.from('v_overall_leaderboard_ranked').select('*').eq('student_id', user.id).maybeSingle(),
        supabase.from('topic_progress').select('*').eq('student_id', user.id),
        supabase.from('v_topic_leaderboard_ranked').select('*').eq('student_id', user.id),
        supabase
          .from('spin_history')
          .select('id, topic_id, wheel_angle, spun_at')
          .eq('student_id', user.id)
          .order('spun_at', { ascending: false })
          .limit(6),
      ]);

      setOverallRow(overallRes.data || null);

      const pMap = {};
      (progressRes.data || []).forEach((row) => {
        pMap[row.topic_id] = row;
      });
      setProgressMap(pMap);

      const bMap = {};
      (topicLbRes.data || []).forEach((row) => {
        bMap[row.topic_id] = row;
      });
      setTopicBestMap(bMap);

      setSpinHistory(spinRes.data || []);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const completedTopicIds = new Set(Object.keys(topicBestMap).map(Number));
  const totalPoints = overallRow?.total_points || 0;
  const topicsCompleted = overallRow?.topics_completed || completedTopicIds.size;
  const avgAccuracy = overallRow?.average_accuracy ? Number(overallRow.average_accuracy).toFixed(1) : '0.0';
  const currentRank = overallRow?.rank ? `#${overallRow.rank}` : 'Unranked';
  const overallProgressPct = Math.round((topicsCompleted / TOPICS.length) * 100);

  const handleTopicSelected = async (topic, angle) => {
    if (!supabase || !user) return;
    const { data } = await supabase
      .from('spin_history')
      .insert({
        student_id: user.id,
        topic_id: topic.id,
        wheel_angle: angle,
      })
      .select()
      .single();

    if (data) {
      setSpinHistory((prev) => [data, ...prev].slice(0, 6));
    }
  };

  const handleOpenTopic = (topic) => {
    sound.playClick();
    navigate(`/topic/${topic.slug}/learn`);
  };

  const scrollToWheel = () => {
    sound.playClick();
    wheelSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="min-h-screen quest-bg quest-grid-pattern text-white pb-16">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Welcome Hero Strip */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card-strong rounded-3xl p-6 sm:p-8 border border-white/15 flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-400/15 border border-yellow-300/30 text-yellow-200 text-xs font-extrabold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              {profile?.student_class || '10th Standard'} • Grammar Quest Hub
            </div>
            <h1 className="text-3xl sm:text-4xl font-display font-bold leading-tight">
              Welcome back,{' '}
              <span className="bg-gradient-to-r from-yellow-300 via-pink-300 to-cyan-300 bg-clip-text text-transparent">
                {profile?.full_name || 'Champion'}!
              </span>
            </h1>
            <p className="text-slate-300 text-sm sm:text-base mt-1.5 max-w-xl">
              Spin the wheel to pick your next English grammar mission. Complete Learn → Practice → Final Quiz to lock in leaderboard points!
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button type="button" onClick={scrollToWheel} className="btn-quest btn-quest-gold px-6 py-3.5 text-sm sm:text-base">
              <Play className="w-4 h-4 fill-indigo-950" />
              Start Playing
            </button>
            <Link to="/leaderboard/overall" className="btn-quest px-5 py-3.5 text-sm glass-card hover:bg-white/15 text-white border border-white/20">
              <Trophy className="w-4 h-4 text-yellow-300" />
              Rankings
            </Link>
          </div>
        </motion.section>

        {/* 4 Key Stat Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-card rounded-2xl p-5 border border-yellow-400/20">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">Total Points</span>
              <Star className="w-5 h-5 text-yellow-300 fill-yellow-300/30" />
            </div>
            <div className="text-3xl font-display font-bold text-yellow-300">{loading ? '—' : totalPoints}</div>
            <div className="text-xs text-slate-400 mt-1">Best scores across 11 topics</div>
          </div>

          <div className="glass-card rounded-2xl p-5 border border-emerald-400/20">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">Topics Completed</span>
              <CheckCircle2 className="w-5 h-5 text-emerald-300" />
            </div>
            <div className="text-3xl font-display font-bold text-emerald-300">
              {loading ? '—' : `${topicsCompleted} / 11`}
            </div>
            <div className="text-xs text-slate-400 mt-1">{overallProgressPct}% curriculum mastered</div>
          </div>

          <div className="glass-card rounded-2xl p-5 border border-cyan-400/20">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">Overall Accuracy</span>
              <TrendingUp className="w-5 h-5 text-cyan-300" />
            </div>
            <div className="text-3xl font-display font-bold text-cyan-300">
              {loading ? '—' : `${avgAccuracy}%`}
            </div>
            <div className="text-xs text-slate-400 mt-1">Average quiz performance</div>
          </div>

          <div className="glass-card rounded-2xl p-5 border border-fuchsia-400/20">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">Leaderboard Rank</span>
              <Trophy className="w-5 h-5 text-fuchsia-300" />
            </div>
            <div className="text-3xl font-display font-bold text-fuchsia-300">{loading ? '—' : currentRank}</div>
            <Link to="/leaderboard/overall" className="text-xs text-fuchsia-200 hover:underline mt-1 inline-block">
              View Overall Table →
            </Link>
          </div>
        </section>

        {/* Spinning Wheel Arena + Recent Activity Sidebar */}
        <section ref={wheelSectionRef} className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 glass-card-strong rounded-3xl p-6 sm:p-8 border border-white/15 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/20 border border-violet-400/30 text-violet-200 text-xs font-extrabold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              11-Topic Lucky Grammar Wheel
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-6">
              Spin to Unlock Your Next Challenge!
            </h2>
            <SpinningWheel
              completedTopicIds={completedTopicIds}
              onTopicSelected={handleTopicSelected}
              onOpenTopic={handleOpenTopic}
            />
          </div>

          {/* Right Column: Overall Progress + Spin History */}
          <div className="lg:col-span-4 space-y-6">
            {/* My Progress Card */}
            <div className="glass-card-strong rounded-3xl p-6 border border-white/15">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display font-bold text-lg text-white">My Progress</h3>
                <Link to="/progress" className="text-xs font-bold text-cyan-300 hover:underline">
                  Full Report
                </Link>
              </div>
              <div className="flex items-end justify-between mb-2">
                <span className="text-sm text-slate-300">Quest Completion</span>
                <span className="font-display font-bold text-xl text-yellow-300">{overallProgressPct}%</span>
              </div>
              <div className="w-full h-3.5 rounded-full bg-slate-800 overflow-hidden border border-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${overallProgressPct}%` }}
                  transition={{ duration: 0.8 }}
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-yellow-400"
                />
              </div>
              <p className="text-xs text-slate-400 mt-3">
                Complete all 11 topics to earn up to <strong className="text-white">1,650 total points</strong> (15 questions × 10 pts per topic)!
              </p>
            </div>

            {/* Spin Activity History */}
            <div className="glass-card-strong rounded-3xl p-6 border border-white/15">
              <div className="flex items-center gap-2 mb-4">
                <History className="w-5 h-5 text-pink-300" />
                <h3 className="font-display font-bold text-lg text-white">Recent Spins</h3>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-6 text-slate-400">
                  <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading history...
                </div>
              ) : spinHistory.length === 0 ? (
                <p className="text-sm text-slate-400 py-4 text-center">
                  No spins recorded yet. Press <strong>SPIN</strong> to save your first topic!
                </p>
              ) : (
                <div className="space-y-2.5">
                  {spinHistory.map((item) => {
                    const topic = TOPICS.find((t) => t.id === item.topic_id);
                    if (!topic) return null;
                    return (
                      <Link
                        key={item.id}
                        to={`/topic/${topic.slug}/learn`}
                        className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-white"
                            style={{ backgroundColor: topic.color }}
                          >
                            <TopicIcon name={topic.icon} className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{topic.name}</div>
                            <div className="text-[11px] text-slate-400">{formatDateTime(item.spun_at)}</div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Topic-Wise Performance Grid */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-2xl font-display font-bold text-white">Topic-Wise Performance</h2>
              <p className="text-sm text-slate-400">Pick any topic directly or spin the wheel to decide your quest!</p>
            </div>
            <Link to="/topics" className="text-sm font-bold text-cyan-300 hover:text-cyan-200 flex items-center gap-1">
              View All Topics <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {TOPICS.map((topic) => {
              const prog = progressMap[topic.id];
              const best = topicBestMap[topic.id];
              const learnDone = Boolean(prog?.learn_completed);
              const practiceDone = Boolean(prog?.practice_completed);

              return (
                <Link
                  key={topic.id}
                  to={`/topic/${topic.slug}/learn`}
                  className="group glass-card rounded-2xl p-4 border border-white/10 hover:border-white/30 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md"
                        style={{ backgroundColor: topic.color }}
                      >
                        <TopicIcon name={topic.icon} className="w-5 h-5" />
                      </div>
                      {best ? (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-[11px] font-bold">
                          Rank #{best.rank}
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-white/8 text-slate-400 text-[11px] font-bold">
                          #{topic.wheelOrder}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-base text-white group-hover:text-yellow-200 transition leading-snug">
                      {topic.name}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-3 text-[11px] font-bold">
                      <span className={`px-2 py-0.5 rounded-md ${learnDone ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/8 text-slate-400'}`}>
                        1. Learn {learnDone ? '✓' : ''}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md ${practiceDone ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/8 text-slate-400'}`}>
                        2. Prac {practiceDone ? '✓' : ''}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md flex items-center gap-0.5 ${best ? 'bg-yellow-500/20 text-yellow-200' : 'bg-white/8 text-slate-400'}`}>
                        {!practiceDone && <Lock className="w-2.5 h-2.5" />}
                        3. Quiz
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-bold">
                      {best ? `${best.best_score_points} / 150 pts` : 'Not attempted'}
                    </span>
                    <span className="text-cyan-300 font-bold group-hover:translate-x-0.5 transition">
                      {best ? 'Replay →' : 'Start →'}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
