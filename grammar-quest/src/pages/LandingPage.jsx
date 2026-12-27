import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  BookOpen,
  Target,
  Trophy,
  ArrowRight,
  Zap,
  ShieldCheck,
  Award,
  Volume2,
} from 'lucide-react';
import { TOPICS } from '../data/topics';
import TopicIcon from '../components/TopicIcon';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen quest-bg quest-grid-pattern text-white">
      {/* Top Bar */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-amber-400 flex items-center justify-center shadow-lg shadow-fuchsia-500/30">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="font-display font-bold text-xl bg-gradient-to-r from-yellow-200 via-pink-200 to-cyan-200 bg-clip-text text-transparent">
              GRAMMAR QUEST
            </div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              TN 10th Std State Board
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          {user ? (
            <Link to="/dashboard" className="btn-quest btn-quest-gold px-5 py-2.5 text-sm">
              Go to Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-bold text-slate-200 hover:text-white hover:bg-white/10 transition"
              >
                Login
              </Link>
              <Link to="/register" className="btn-quest btn-quest-gold px-5 py-2.5 text-sm">
                Start Free
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-16 lg:pt-16 lg:pb-24 grid lg:grid-cols-12 gap-10 items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-7 space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/30 text-fuchsia-200 text-xs font-extrabold uppercase tracking-wider">
            <Zap className="w-4 h-4 text-yellow-300" />
            Tamil Nadu SSLC English Gaming Hub
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold leading-tight">
            Spin, Learn &amp; Win{' '}
            <span className="bg-gradient-to-r from-yellow-300 via-pink-400 to-cyan-300 bg-clip-text text-transparent">
              10th English Grammar!
            </span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
            Turn SSLC grammar revision into an exciting arcade challenge. Spin the 11-topic wheel, master rules &amp; textbook glossary meanings, beat practice rounds, ace timed final quizzes, and climb the live leaderboards!
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link to={user ? '/dashboard' : '/register'} className="btn-quest btn-quest-gold px-7 py-4 text-base sm:text-lg">
              <Sparkles className="w-5 h-5" />
              Start Playing Now
            </Link>
            <Link
              to="/login"
              className="btn-quest px-7 py-4 text-base glass-card hover:bg-white/15 text-white border border-white/20"
            >
              Student Login
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-5 max-w-lg pt-4">
            <div className="glass-card rounded-2xl p-3.5 text-center">
              <div className="font-display font-bold text-2xl sm:text-3xl text-yellow-300">11</div>
              <div className="text-xs font-bold text-slate-300">Grammar Topics</div>
            </div>
            <div className="glass-card rounded-2xl p-3.5 text-center">
              <div className="font-display font-bold text-2xl sm:text-3xl text-cyan-300">275</div>
              <div className="text-xs font-bold text-slate-300">Questions</div>
            </div>
            <div className="glass-card rounded-2xl p-3.5 text-center">
              <div className="font-display font-bold text-2xl sm:text-3xl text-pink-300">12</div>
              <div className="text-xs font-bold text-slate-300">Leaderboards</div>
            </div>
          </div>
        </motion.div>

        {/* Visual Showcase Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="lg:col-span-5"
        >
          <div className="relative glass-card-strong rounded-3xl p-6 border border-white/15 shadow-2xl animate-float-slow">
            <div className="flex items-center justify-between mb-5">
              <span className="text-xs font-extrabold uppercase tracking-widest text-yellow-300">
                3-Stage Quest Flow
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 bg-emerald-500/15 px-2.5 py-1 rounded-full">
                <Volume2 className="w-3.5 h-3.5" /> Sound FX
              </span>
            </div>

            <div className="space-y-3.5">
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-violet-600/30 to-indigo-600/20 border border-violet-400/25">
                <div className="w-12 h-12 rounded-2xl bg-violet-500 flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="font-display font-bold text-base text-white">1. LEARN – Rules &amp; Definitions</div>
                  <div className="text-xs text-slate-300">Simple notes, examples &amp; common exam mistakes</div>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-cyan-600/30 to-emerald-600/20 border border-cyan-400/25">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500 flex items-center justify-center shrink-0">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="font-display font-bold text-base text-white">2. PRACTICE – 10 Fun Questions</div>
                  <div className="text-xs text-slate-300">MCQ, fill-blanks, match &amp; sentence correction</div>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-amber-500/30 to-pink-600/25 border border-amber-400/30">
                <div className="w-12 h-12 rounded-2xl bg-amber-400 flex items-center justify-center shrink-0">
                  <Trophy className="w-6 h-6 text-indigo-950" />
                </div>
                <div>
                  <div className="font-display font-bold text-base text-white">3. FINAL QUIZ – Win the Rank!</div>
                  <div className="text-xs text-slate-300">15 timed MCQs • +10 pts each • Live podium</div>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Verified DB Scoring
              </span>
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-yellow-300" /> Gold • Silver • Bronze
              </span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 11 Topics Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-display font-bold mb-2">
            Explore All 11 Grammar Arenas
          </h2>
          <p className="text-slate-300 text-sm sm:text-base">
            Every section on the spinning wheel unlocks its own Learn, Practice, Quiz, and Leaderboard!
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {TOPICS.map((t) => (
            <div
              key={t.id}
              className="glass-card rounded-2xl p-4 flex items-start gap-3.5 border border-white/10 hover:border-white/25 transition"
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-md text-white"
                style={{ backgroundColor: t.color }}
              >
                <TopicIcon name={t.icon} className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  Arena #{t.wheelOrder}
                </div>
                <div className="font-display font-bold text-sm text-white leading-snug">{t.name}</div>
                <div className="text-xs text-slate-400 mt-1 line-clamp-2">{t.description}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/10 py-6 text-center text-xs text-slate-400">
        GRAMMAR QUEST – Spin, Learn &amp; Win! • Built for Tamil Nadu 10th Standard State Board (SSLC) Students
      </footer>
    </div>
  );
}
