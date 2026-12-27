import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Trophy,
  Lock,
  Loader2,
  Sparkles,
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import RichText from '../../components/RichText';
import TopicIcon from '../../components/TopicIcon';
import { getTopicBySlug } from '../../data/topics';
import { useAuth } from '../../context/AuthContext';
import { useSound } from '../../context/SoundContext';
import { supabase } from '../../lib/supabase';

const TYPE_LABELS = {
  mcq: 'Multiple Choice',
  fill_blank: 'Fill in the Blank',
  match: 'Match the Following',
  correction: 'Sentence Correction',
};

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function PracticeDashboard() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { sound } = useSound();
  const topic = getTopicBySlug(slug);

  const [loading, setLoading] = useState(true);
  const [learnCompleted, setLearnCompleted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState({}); // { questionId: { correct, chosen } }
  const [selectedOpt, setSelectedOpt] = useState('');
  const [matchSelections, setMatchSelections] = useState({}); // { left: right }
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!topic || !supabase || !user) return;
    setLoading(true);
    Promise.all([
      supabase
        .from('topic_progress')
        .select('learn_completed, practice_completed')
        .eq('student_id', user.id)
        .eq('topic_id', topic.id)
        .maybeSingle(),
      supabase
        .from('practice_questions')
        .select('*')
        .eq('topic_id', topic.id)
        .eq('is_active', true)
        .order('order_index', { ascending: true }),
    ])
      .then(([progRes, qRes]) => {
        setLearnCompleted(Boolean(progRes.data?.learn_completed));
        setQuestions(qRes.data || []);
      })
      .finally(() => setLoading(false));
  }, [topic, user]);

  const currentQ = questions[idx] || null;

  const shuffledRightOptions = useMemo(() => {
    if (!currentQ || currentQ.question_type !== 'match') return [];
    return shuffleArray((currentQ.match_pairs || []).map((p) => p.right));
  }, [currentQ]);

  const answeredState = currentQ ? results[currentQ.id] : null;
  const correctCount = Object.values(results).filter((r) => r.correct).length;
  const wrongCount = Object.values(results).filter((r) => !r.correct).length;

  const submitAnswer = () => {
    if (!currentQ || answeredState) return;

    let isCorrect = false;
    let chosenSummary = '';

    if (currentQ.question_type === 'match') {
      const pairs = currentQ.match_pairs || [];
      if (Object.keys(matchSelections).length < pairs.length) return;
      isCorrect = pairs.every((p) => matchSelections[p.left] === p.right);
      chosenSummary = pairs.map((p) => `${p.left} → ${matchSelections[p.left]}`).join(', ');
    } else {
      if (!selectedOpt) return;
      isCorrect = selectedOpt.trim().toLowerCase() === currentQ.correct_answer.trim().toLowerCase();
      chosenSummary = selectedOpt;
    }

    if (isCorrect) sound.playCorrect();
    else sound.playWrong();

    setResults((prev) => ({
      ...prev,
      [currentQ.id]: { correct: isCorrect, chosen: chosenSummary },
    }));
  };

  const handleNext = async () => {
    sound.playClick();
    if (idx < questions.length - 1) {
      setIdx((i) => i + 1);
      setSelectedOpt('');
      setMatchSelections({});
      return;
    }

    // Complete Practice Session & persist to Supabase topic_progress
    setFinished(true);
    setSaving(true);
    const totalCorrect = Object.values(results).filter((r) => r.correct).length;

    const { data: existing } = await supabase
      .from('topic_progress')
      .select('practice_best_correct, practice_attempts')
      .eq('student_id', user.id)
      .eq('topic_id', topic.id)
      .maybeSingle();

    await supabase.from('topic_progress').upsert(
      {
        student_id: user.id,
        topic_id: topic.id,
        learn_completed: true,
        practice_completed: true,
        practice_best_correct: Math.max(totalCorrect, existing?.practice_best_correct || 0),
        practice_attempts: (existing?.practice_attempts || 0) + 1,
        practice_completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'student_id,topic_id' }
    );
    setSaving(false);
    sound.playStageComplete();
  };

  const handleRetry = () => {
    sound.playClick();
    setIdx(0);
    setResults({});
    setSelectedOpt('');
    setMatchSelections({});
    setFinished(false);
  };

  if (!topic) {
    return (
      <div className="min-h-screen quest-bg text-white flex items-center justify-center">
        <Link to="/dashboard" className="btn-quest btn-quest-primary px-6 py-3">Return Home</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen quest-bg quest-grid-pattern text-white pb-16">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Link to={`/topic/${topic.slug}/learn`} className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-300 hover:text-white">
            <ArrowLeft className="w-4 h-4" /> Back to Learn
          </Link>
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <Link to={`/topic/${topic.slug}/learn`} className="px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
              1. Learn ✓
            </Link>
            <span className="px-3 py-1.5 rounded-full bg-cyan-600 text-white shadow">2. Practice</span>
            <span className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-500">
              3. Final Quiz
            </span>
          </div>
        </div>

        {/* Header Banner */}
        <div className="glass-card-strong rounded-3xl p-5 sm:p-6 border border-white/15 mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white" style={{ backgroundColor: topic.color }}>
              <TopicIcon name={topic.icon} className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-cyan-300">
                Dashboard 2 – Practice Session
              </div>
              <h1 className="text-xl sm:text-2xl font-display font-bold">{topic.name}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-extrabold">
            <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
              ✓ {correctCount} Correct
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-200 border border-rose-400/30">
              ✗ {wrongCount} Wrong
            </span>
          </div>
        </div>

        {loading ? (
          <div className="glass-card-strong rounded-3xl p-16 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-cyan-300 mx-auto mb-3" />
            <p className="text-slate-300">Loading practice questions...</p>
          </div>
        ) : !learnCompleted ? (
          <div className="glass-card-strong rounded-3xl p-10 text-center border border-amber-400/30">
            <Lock className="w-12 h-12 text-yellow-300 mx-auto mb-3" />
            <h2 className="text-2xl font-display font-bold mb-2">Complete Dashboard 1 First!</h2>
            <p className="text-slate-300 text-sm mb-6 max-w-md mx-auto">
              Read the grammar rules &amp; examples in the Learn Dashboard and click <strong>Mark as Completed</strong> to unlock Practice.
            </p>
            <Link to={`/topic/${topic.slug}/learn`} className="btn-quest btn-quest-primary px-6 py-3">
              Go to Learn Dashboard
            </Link>
          </div>
        ) : finished ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card-strong rounded-3xl p-8 border border-emerald-400/30 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-yellow-300" />
            </div>
            <h2 className="text-3xl font-display font-bold text-white mb-2">Practice Complete!</h2>
            <p className="text-slate-300 text-sm mb-6">
              You scored <strong className="text-emerald-300">{correctCount} / {questions.length}</strong> in Practice. The 15-question Final Round Quiz is now <strong>unlocked</strong>!
            </p>

            <div className="flex flex-wrap justify-center gap-3">
              <button type="button" onClick={handleRetry} className="btn-quest glass-card border border-white/20 px-6 py-3.5 text-sm text-white">
                <RotateCcw className="w-4 h-4" /> Retry Practice
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => navigate(`/topic/${topic.slug}/quiz`)}
                className="btn-quest btn-quest-gold px-7 py-3.5 text-sm sm:text-base"
              >
                <Trophy className="w-5 h-5" />
                Start Final Round Quiz
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ) : currentQ ? (
          <div className="glass-card-strong rounded-3xl p-6 sm:p-8 border border-white/15">
            {/* Progress Bar */}
            <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-2">
              <span>Question {idx + 1} of {questions.length}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 border border-cyan-400/30">
                {TYPE_LABELS[currentQ.question_type] || currentQ.question_type}
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden mb-6">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all duration-300"
                style={{ width: `${((idx + (answeredState ? 1 : 0)) / questions.length) * 100}%` }}
              />
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-white leading-relaxed mb-6">
              <RichText text={currentQ.prompt} />
            </h2>

            {/* Question Input */}
            {currentQ.question_type === 'match' ? (
              <div className="space-y-3 mb-6">
                {(currentQ.match_pairs || []).map((pair) => {
                  const chosen = matchSelections[pair.left] || '';
                  const isPairRight = answeredState && chosen === pair.right;
                  const isPairWrong = answeredState && chosen !== pair.right;
                  return (
                    <div
                      key={pair.left}
                      className={`grid sm:grid-cols-2 gap-3 items-center p-3 rounded-2xl border ${
                        isPairRight
                          ? 'bg-emerald-500/15 border-emerald-400/40'
                          : isPairWrong
                          ? 'bg-rose-500/15 border-rose-400/40'
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <div className="font-bold text-sm text-yellow-200">{pair.left}</div>
                      <select
                        disabled={Boolean(answeredState)}
                        value={chosen}
                        onChange={(e) =>
                          setMatchSelections((prev) => ({ ...prev, [pair.left]: e.target.value }))
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                      >
                        <option value="">-- Select match --</option>
                        {shuffledRightOptions.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3 mb-6">
                {(currentQ.options || []).map((opt) => {
                  const isSelected = selectedOpt === opt;
                  const isRightOpt = opt.trim().toLowerCase() === currentQ.correct_answer.trim().toLowerCase();

                  let styleClass = 'bg-white/6 border-white/15 hover:bg-white/12 text-white';
                  if (answeredState) {
                    if (isRightOpt) styleClass = 'bg-emerald-500/25 border-emerald-400 text-emerald-100';
                    else if (isSelected && !isRightOpt) styleClass = 'bg-rose-500/25 border-rose-400 text-rose-100';
                    else styleClass = 'bg-white/4 border-white/10 text-slate-400';
                  } else if (isSelected) {
                    styleClass = 'bg-violet-600/40 border-violet-300 text-white ring-2 ring-violet-400';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(answeredState)}
                      onClick={() => {
                        sound.playClick();
                        setSelectedOpt(opt);
                      }}
                      className={`p-4 rounded-2xl border text-left text-sm font-bold transition cursor-pointer ${styleClass}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Feedback Banner */}
            {answeredState && (
              <div
                className={`mb-6 p-4 rounded-2xl border ${
                  answeredState.correct
                    ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-100'
                    : 'bg-rose-500/15 border-rose-400/35 text-rose-100'
                }`}
              >
                <div className="flex items-center gap-2 font-display font-bold text-base mb-1">
                  {answeredState.correct ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-300" /> Correct Answer! Awesome job!
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-rose-300" /> Not quite! Correct Answer: {currentQ.correct_answer}
                    </>
                  )}
                </div>
                <p className="text-sm opacity-95 leading-relaxed">{currentQ.explanation}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleRetry}
                className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restart Practice
              </button>

              {!answeredState ? (
                <button
                  type="button"
                  onClick={submitAnswer}
                  disabled={
                    currentQ.question_type === 'match'
                      ? Object.keys(matchSelections).length < (currentQ.match_pairs || []).length
                      : !selectedOpt
                  }
                  className="btn-quest btn-quest-primary px-7 py-3 text-sm"
                >
                  Check Answer
                </button>
              ) : (
                <button type="button" onClick={handleNext} className="btn-quest btn-quest-gold px-7 py-3 text-sm">
                  {idx < questions.length - 1 ? 'Next Question' : 'Complete Practice'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="glass-card-strong rounded-3xl p-10 text-center text-slate-300">
            No practice questions found for this topic yet.
          </div>
        )}
      </main>
    </div>
  );
}
