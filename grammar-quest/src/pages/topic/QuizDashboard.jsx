import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Timer,
  Trophy,
  ArrowLeft,
  ArrowRight,
  Lock,
  Loader2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  AlertCircle,
  Clock,
  Zap,
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import RichText from '../../components/RichText';
import TopicIcon from '../../components/TopicIcon';
import { getTopicBySlug } from '../../data/topics';
import { useAuth } from '../../context/AuthContext';
import { useSound } from '../../context/SoundContext';
import { supabase, getAccessToken } from '../../lib/supabase';
import { formatDuration, getPerformanceMessage } from '../../lib/format';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizDashboard() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { sound } = useSound();
  const topic = getTopicBySlug(slug);

  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [started, setStarted] = useState(false);
  const [idx, setIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [answers, setAnswers] = useState([]); // [{ questionId, selectedOptionIndex, timeSpentSeconds }]
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const quizStartRef = useRef(0);
  const questionStartRef = useRef(0);
  const advancingRef = useRef(false);

  const loadQuizSetup = useCallback(async () => {
    if (!topic || !supabase || !user) return;
    setLoading(true);
    setError('');
    try {
      const { data: prog } = await supabase
        .from('topic_progress')
        .select('learn_completed, practice_completed')
        .eq('student_id', user.id)
        .eq('topic_id', topic.id)
        .maybeSingle();

      const isUnlocked = Boolean(prog?.learn_completed && prog?.practice_completed);
      setUnlocked(isUnlocked);

      if (!isUnlocked) {
        setLoading(false);
        return;
      }

      const token = await getAccessToken();
      const apiRes = await fetch(`/api/quiz-questions?topicId=${topic.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (apiRes.ok) {
        const json = await apiRes.json();
        setQuestions(json.questions || []);
      } else {
        // Fallback to safe RLS-protected view (also hides correct_option_index!)
        const { data: viewData, error: viewErr } = await supabase
          .from('public_quiz_questions')
          .select('*')
          .eq('topic_id', topic.id)
          .order('order_index', { ascending: true });
        if (viewErr) throw viewErr;
        setQuestions(viewData || []);
      }
    } catch (err) {
      setError(err?.message || 'Unable to load quiz questions right now.');
    } finally {
      setLoading(false);
    }
  }, [topic, user]);

  useEffect(() => {
    loadQuizSetup();
  }, [loadQuizSetup]);

  const submitFinalQuiz = useCallback(
    async (finalAnswers) => {
      setSubmitting(true);
      setError('');
      try {
        const totalSeconds = Math.max(5, Math.round((Date.now() - quizStartRef.current) / 1000));
        const token = await getAccessToken();

        const res = await fetch('/api/submit-quiz', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            topicId: topic.id,
            timeTakenSeconds: totalSeconds,
            answers: finalAnswers,
          }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.error || 'Could not submit quiz. Ensure Vercel API & service role key are configured.');
        }

        setResult(data.result);
        sound.playQuizFanfare();

        if (Number(data.result?.accuracy_percent) >= 70) {
          confetti({
            particleCount: 110,
            spread: 75,
            origin: { y: 0.55 },
          });
        }
      } catch (err) {
        sound.playWrong();
        setError(err?.message || 'Quiz submission failed.');
      } finally {
        setSubmitting(false);
      }
    },
    [topic, sound]
  );

  const commitQuestionAndAdvance = useCallback(
    (chosenOptionIndex) => {
      if (advancingRef.current || !questions[idx]) return;
      advancingRef.current = true;

      const currentQ = questions[idx];
      const spent = Math.max(1, Math.round((Date.now() - questionStartRef.current) / 1000));
      const nextAnswers = [
        ...answers,
        {
          questionId: currentQ.id,
          selectedOptionIndex: chosenOptionIndex,
          timeSpentSeconds: spent,
        },
      ];
      setAnswers(nextAnswers);

      if (idx < questions.length - 1) {
        const nextIndex = idx + 1;
        setIdx(nextIndex);
        setSelectedIdx(null);
        setTimeLeft(questions[nextIndex]?.time_limit_seconds || 60);
        questionStartRef.current = Date.now();
        advancingRef.current = false;
      } else {
        advancingRef.current = false;
        submitFinalQuiz(nextAnswers);
      }
    },
    [answers, idx, questions, submitFinalQuiz]
  );

  // Per-question countdown timer
  useEffect(() => {
    if (!started || result || submitting || !questions[idx]) return undefined;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          commitQuestionAndAdvance(selectedIdx);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [started, result, submitting, idx, questions, selectedIdx, commitQuestionAndAdvance]);

  const startQuiz = () => {
    sound.playSpinStart();
    setResult(null);
    setAnswers([]);
    setIdx(0);
    setSelectedIdx(null);
    setTimeLeft(questions[0]?.time_limit_seconds || 60);
    setStarted(true);
    quizStartRef.current = Date.now();
    questionStartRef.current = Date.now();
    advancingRef.current = false;
  };

  if (!topic) {
    return (
      <div className="min-h-screen quest-bg text-white flex items-center justify-center">
        <Link to="/dashboard" className="btn-quest btn-quest-primary px-6 py-3">Back Home</Link>
      </div>
    );
  }

  const currentQ = questions[idx];
  const perf = result ? getPerformanceMessage(result.accuracy_percent) : null;

  return (
    <div className="min-h-screen quest-bg quest-grid-pattern text-white pb-16">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-300 hover:text-white">
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </Link>
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <Link to={`/topic/${topic.slug}/learn`} className="px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
              1. Learn ✓
            </Link>
            <Link to={`/topic/${topic.slug}/practice`} className="px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
              2. Practice ✓
            </Link>
            <span className="px-3 py-1.5 rounded-full bg-amber-400 text-indigo-950 shadow">
              3. Final Quiz
            </span>
          </div>
        </div>

        {error && (
          <div className="mb-5 p-4 rounded-2xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-sm flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="glass-card-strong rounded-3xl p-16 text-center">
            <Loader2 className="w-9 h-9 animate-spin text-yellow-300 mx-auto mb-3" />
            <p className="text-slate-300 font-display text-lg">Preparing Final Round Quiz...</p>
          </div>
        ) : !unlocked ? (
          <div className="glass-card-strong rounded-3xl p-10 text-center border border-amber-400/30">
            <Lock className="w-12 h-12 text-yellow-300 mx-auto mb-3" />
            <h2 className="text-2xl font-display font-bold mb-2">Final Round Locked</h2>
            <p className="text-slate-300 text-sm mb-6 max-w-md mx-auto">
              To keep learning fair and fun, please finish <strong>Dashboard 1 (Learn)</strong> and <strong>Dashboard 2 (Practice)</strong> for <strong>{topic.name}</strong> first.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to={`/topic/${topic.slug}/learn`} className="btn-quest btn-quest-primary px-6 py-3 text-sm">
                Go to Learn
              </Link>
              <Link to={`/topic/${topic.slug}/practice`} className="btn-quest glass-card border border-white/20 px-6 py-3 text-sm text-white">
                Go to Practice
              </Link>
            </div>
          </div>
        ) : result ? (
          /* ================= FINAL RESULTS SCREEN ================= */
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="glass-card-strong rounded-3xl p-7 sm:p-10 border-2 border-yellow-400/35 text-center shadow-2xl">
              <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-yellow-300 to-orange-500 flex items-center justify-center shadow-xl mb-4">
                <Trophy className="w-10 h-10 text-indigo-950" />
              </div>
              <div className="text-xs font-extrabold uppercase tracking-widest text-yellow-300 mb-1">
                {topic.name} • Final Round Results
              </div>
              <h1 className={`text-3xl sm:text-4xl font-display font-bold mb-2 ${perf.tone}`}>
                {perf.title}
              </h1>
              <p className="text-slate-300 text-sm sm:text-base max-w-lg mx-auto mb-6">
                {perf.subtitle}
              </p>

              {/* Rank & Best Score Banner */}
              <div className="inline-flex flex-wrap items-center justify-center gap-3 mb-7">
                <span className="px-4 py-2 rounded-full bg-violet-500/20 border border-violet-400/30 text-violet-100 text-xs font-extrabold">
                  Topic Rank: #{result.new_topic_rank || '—'}
                </span>
                <span className="px-4 py-2 rounded-full bg-cyan-500/20 border border-cyan-400/30 text-cyan-100 text-xs font-extrabold">
                  Overall Rank: #{result.new_overall_rank || '—'}
                </span>
                {result.is_new_best ? (
                  <span className="px-4 py-2 rounded-full bg-emerald-500/25 border border-emerald-300/40 text-emerald-100 text-xs font-extrabold">
                    ★ New Personal Best Recorded!
                  </span>
                ) : (
                  <span className="px-4 py-2 rounded-full bg-white/10 border border-white/15 text-slate-300 text-xs font-bold">
                    Best kept at {result.best_score_points} pts (no artificial stacking)
                  </span>
                )}
              </div>

              {/* Score Breakdown Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-7">
                <div className="p-3.5 rounded-2xl bg-white/6 border border-white/10">
                  <div className="text-[11px] font-bold text-slate-400 uppercase">Total Qs</div>
                  <div className="text-2xl font-display font-bold text-white">{result.total_questions}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-emerald-500/12 border border-emerald-400/25">
                  <div className="text-[11px] font-bold text-emerald-300 uppercase">Correct</div>
                  <div className="text-2xl font-display font-bold text-emerald-300">{result.correct_answers}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-rose-500/12 border border-rose-400/25">
                  <div className="text-[11px] font-bold text-rose-300 uppercase">Wrong</div>
                  <div className="text-2xl font-display font-bold text-rose-300">{result.wrong_answers}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-cyan-500/12 border border-cyan-400/25">
                  <div className="text-[11px] font-bold text-cyan-300 uppercase">Accuracy</div>
                  <div className="text-2xl font-display font-bold text-cyan-300">{Number(result.accuracy_percent).toFixed(0)}%</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-yellow-400/15 border border-yellow-300/30">
                  <div className="text-[11px] font-bold text-yellow-200 uppercase">Points</div>
                  <div className="text-2xl font-display font-bold text-yellow-300">+{result.score_points}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/6 border border-white/10">
                  <div className="text-[11px] font-bold text-slate-400 uppercase">Time</div>
                  <div className="text-2xl font-display font-bold text-white">{formatDuration(result.time_taken_seconds)}</div>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                <Link to={`/leaderboard/topic/${topic.slug}`} className="btn-quest btn-quest-gold px-7 py-3.5 text-sm sm:text-base">
                  <Trophy className="w-5 h-5" /> View {topic.shortName} Leaderboard
                </Link>
                <Link to="/leaderboard/overall" className="btn-quest btn-quest-primary px-6 py-3.5 text-sm">
                  <Award className="w-4 h-4" /> Overall Leaderboard
                </Link>
                <button type="button" onClick={startQuiz} className="btn-quest glass-card border border-white/20 px-6 py-3.5 text-sm text-white">
                  <RotateCcw className="w-4 h-4" /> Retry Quiz
                </button>
              </div>
            </div>

            {/* Detailed Answer Review */}
            <div className="glass-card-strong rounded-3xl p-6 sm:p-8 border border-white/15">
              <h2 className="font-display font-bold text-xl text-white mb-4">Question-by-Question Review</h2>
              <div className="space-y-3">
                {(result.review || []).map((r, i) => (
                  <div
                    key={r.question_id}
                    className={`p-4 rounded-2xl border ${
                      r.is_correct ? 'bg-emerald-500/8 border-emerald-400/25' : 'bg-rose-500/8 border-rose-400/25'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 mb-2">
                      {r.is_correct ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
                      )}
                      <div className="text-sm font-bold text-white">
                        Q{i + 1}. <RichText text={r.prompt} />
                      </div>
                    </div>
                    <div className="pl-7 text-xs space-y-1">
                      {!r.is_correct && (
                        <div className="text-rose-200">
                          Your answer: <strong>{r.selected_option_index !== null ? r.options[r.selected_option_index] : 'Time expired / unanswered'}</strong>
                        </div>
                      )}
                      <div className="text-emerald-200">
                        Correct answer: <strong>{r.options[r.correct_option_index]}</strong>
                      </div>
                      <div className="text-slate-300 mt-1">{r.explanation}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ) : !started ? (
          /* ================= QUIZ INTRO CARD ================= */
          <div className="glass-card-strong rounded-3xl p-8 sm:p-10 border border-white/15 text-center">
            <div
              className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center shadow-lg mb-4 text-white"
              style={{ backgroundColor: topic.color }}
            >
              <TopicIcon name={topic.icon} className="w-8 h-8" />
            </div>
            <div className="text-xs font-extrabold uppercase tracking-widest text-yellow-300 mb-2">
              Dashboard 3 – Final Round Challenge
            </div>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mb-3">{topic.name}</h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-lg mx-auto mb-7">
              Ready to compete for <strong>Rank #1</strong>? Answer 15 timed MCQs. Every correct answer earns <strong>+10 points</strong>! Only your highest valid score (and fastest tie-break time) counts toward the leaderboard.
            </p>

            <div className="grid sm:grid-cols-3 gap-3 max-w-lg mx-auto mb-8 text-xs font-bold">
              <div className="p-3.5 rounded-2xl bg-white/6 border border-white/10">
                <Zap className="w-5 h-5 text-yellow-300 mx-auto mb-1" />
                {questions.length} MCQs • +10 pts each
              </div>
              <div className="p-3.5 rounded-2xl bg-white/6 border border-white/10">
                <Clock className="w-5 h-5 text-cyan-300 mx-auto mb-1" />
                60s (1 min) per question timer
              </div>
              <div className="p-3.5 rounded-2xl bg-white/6 border border-white/10">
                <Trophy className="w-5 h-5 text-pink-300 mx-auto mb-1" />
                Live Leaderboard Update
              </div>
            </div>

            <button
              type="button"
              onClick={startQuiz}
              disabled={questions.length === 0}
              className="btn-quest btn-quest-gold px-9 py-4 text-lg"
            >
              <Trophy className="w-5 h-5" />
              Begin Final Quiz!
            </button>
          </div>
        ) : submitting ? (
          <div className="glass-card-strong rounded-3xl p-16 text-center">
            <Loader2 className="w-10 h-10 animate-spin text-yellow-300 mx-auto mb-4" />
            <h2 className="text-2xl font-display font-bold text-white mb-1">Grading &amp; Updating Leaderboard...</h2>
            <p className="text-slate-300 text-sm">Verifying your answers securely on the server.</p>
          </div>
        ) : currentQ ? (
          /* ================= ACTIVE QUIZ QUESTION ================= */
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQ.id}
              initial={{ opacity: 0, x: 22 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -22 }}
              transition={{ duration: 0.2 }}
              className="glass-card-strong rounded-3xl p-6 sm:p-8 border border-white/15"
            >
              {/* Top Bar: Question # & Timer */}
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="text-sm font-display font-bold text-slate-200">
                  Question <span className="text-yellow-300">{idx + 1}</span> / {questions.length}
                </div>
                <div
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-display font-bold text-sm border ${
                    timeLeft <= 10
                      ? 'bg-rose-500/25 border-rose-400 text-rose-200 animate-pulse'
                      : 'bg-cyan-500/15 border-cyan-400/30 text-cyan-200'
                  }`}
                >
                  <Timer className="w-4 h-4" /> {timeLeft}s
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden mb-6 border border-white/10">
                <div
                  className="h-full bg-gradient-to-r from-yellow-400 via-pink-500 to-violet-500 transition-all duration-300"
                  style={{ width: `${((idx + 1) / questions.length) * 100}%` }}
                />
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug mb-6">
                <RichText text={currentQ.prompt} />
              </h2>

              <div className="grid sm:grid-cols-2 gap-3.5 mb-7">
                {(currentQ.options || []).map((opt, optIdx) => {
                  const chosen = selectedIdx === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setSelectedIdx(optIdx);
                      }}
                      className={`p-4 rounded-2xl border text-left transition flex items-center gap-3 cursor-pointer ${
                        chosen
                          ? 'bg-gradient-to-r from-violet-600/50 to-fuchsia-600/40 border-yellow-300 text-white ring-2 ring-yellow-300/60 shadow-lg'
                          : 'bg-white/6 border-white/15 hover:bg-white/12 text-slate-100'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-xl font-display font-bold text-sm flex items-center justify-center shrink-0 ${
                          chosen ? 'bg-yellow-300 text-indigo-950' : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {OPTION_LETTERS[optIdx]}
                      </span>
                      <span className="text-sm sm:text-base font-bold">{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="text-xs text-slate-400 font-bold">
                  +10 points for right answer • 0 for wrong
                </div>
                <button
                  type="button"
                  onClick={() => commitQuestionAndAdvance(selectedIdx)}
                  disabled={selectedIdx === null}
                  className="btn-quest btn-quest-gold px-7 py-3.5 text-sm sm:text-base"
                >
                  {idx < questions.length - 1 ? 'Lock & Next' : 'Submit Final Quiz'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        ) : null}
      </main>
    </div>
  );
}
