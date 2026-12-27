import React, { useEffect, useState, useCallback } from 'react';
import {
  Shield,
  Users,
  BarChart3,
  HelpCircle,
  BookOpen,
  Trophy,
  MailCheck,
  Loader2,
  Plus,
  Trash2,
  Edit3,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { getAccessToken } from '../lib/supabase';
import { formatDateTime, formatDuration } from '../lib/format';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'questions', label: 'Quiz Questions', icon: HelpCircle },
  { id: 'materials', label: 'Topics & Learn', icon: BookOpen },
  { id: 'leaderboard', label: 'Leaderboards', icon: Trophy },
  { id: 'emails', label: 'Email Logs', icon: MailCheck },
];

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [data, setData] = useState(null);

  // Filters & Editor State
  const [studentQuery, setStudentQuery] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState(1);
  const [editingQ, setEditingQ] = useState(null); // null or { mode: 'create'|'edit', ... }
  const [editingMat, setEditingMat] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = await getAccessToken();
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || 'Could not load admin dashboard.');
      setData(json);
    } catch (err) {
      setError(err?.message || 'Admin API unavailable.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const adminCall = async (body) => {
    setBusy(true);
    setError('');
    try {
      const token = await getAccessToken();
      const res = await fetch('/api/admin/manage', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || 'Operation failed');
      await loadOverview();
      return json;
    } catch (err) {
      setError(err?.message || 'Operation failed');
      return null;
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStudent = async (student) => {
    const out = await adminCall({
      entity: 'student',
      action: 'toggle_active',
      id: student.id,
      payload: { is_active: !student.is_active },
    });
    if (out) showToast(`${student.full_name} is now ${!student.is_active ? 'Active' : 'Disabled'}.`);
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    const out = await adminCall({
      entity: 'quiz_question',
      action: editingQ.mode === 'create' ? 'create' : 'update',
      id: editingQ.id,
      payload: {
        topic_id: Number(editingQ.topic_id),
        prompt: editingQ.prompt,
        options: editingQ.options,
        correct_option_index: Number(editingQ.correct_option_index),
        explanation: editingQ.explanation,
        difficulty: editingQ.difficulty,
        time_limit_seconds: Number(editingQ.time_limit_seconds || 60),
      },
    });
    if (out) {
      showToast(editingQ.mode === 'create' ? 'Quiz question added!' : 'Quiz question updated!');
      setEditingQ(null);
    }
  };

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm('Delete this quiz question permanently?')) return;
    const out = await adminCall({ entity: 'quiz_question', action: 'delete', id });
    if (out) showToast('Quiz question deleted.');
  };

  const handleSaveMaterial = async (e) => {
    e.preventDefault();
    const out = await adminCall({
      entity: 'learning_material',
      action: 'upsert',
      payload: {
        topic_id: Number(editingMat.topic_id),
        introduction: editingMat.introduction,
        definition: editingMat.definition,
        rules: editingMat.rules || [],
        examples: editingMat.examples || [],
        common_mistakes: editingMat.common_mistakes || [],
        remember_points: editingMat.remember_points || [],
        source_attribution: editingMat.source_attribution,
        is_textbook_based: editingMat.is_textbook_based,
      },
    });
    if (out) {
      showToast('Learning material saved!');
      setEditingMat(null);
    }
  };

  const filteredStudents = (data?.students || []).filter(
    (s) =>
      s.full_name?.toLowerCase().includes(studentQuery.toLowerCase()) ||
      s.email?.toLowerCase().includes(studentQuery.toLowerCase()) ||
      (s.school_name || '').toLowerCase().includes(studentQuery.toLowerCase())
  );

  const filteredQuizQuestions = (data?.quizQuestions || []).filter(
    (q) => Number(q.topic_id) === Number(selectedTopicId)
  );

  return (
    <div className="min-h-screen quest-bg quest-grid-pattern text-white pb-16">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-fuchsia-300 mb-1">
              <Shield className="w-4 h-4" /> Protected Admin Control Center
            </div>
            <h1 className="text-3xl sm:text-4xl font-display font-bold">Admin Dashboard</h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Role-verified via PostgreSQL <code>public.admin_users</code> • Leaderboard alerts sent only to <code>rekhaganesh2008@gmail.com</code>
            </p>
          </div>
          <button
            type="button"
            onClick={loadOverview}
            disabled={loading}
            className="btn-quest glass-card border border-white/20 px-4 py-2.5 text-xs sm:text-sm text-white"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        {toast && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-100 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {toast}
          </div>
        )}
        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {error}
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  active ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg' : 'glass-card text-slate-300 hover:bg-white/15'
                }`}
              >
                <Icon className="w-4 h-4" /> {t.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="glass-card-strong rounded-3xl p-16 text-center">
            <Loader2 className="w-9 h-9 animate-spin text-fuchsia-300 mx-auto mb-3" />
            <p className="text-slate-300">Loading admin analytics...</p>
          </div>
        ) : !data ? null : (
          <>
            {/* ========= OVERVIEW ========= */}
            {tab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="glass-card rounded-2xl p-5 border border-violet-400/20">
                    <div className="text-xs font-bold uppercase text-slate-400">Total Students</div>
                    <div className="text-3xl font-display font-bold text-white mt-1">{data.stats.totalStudents}</div>
                    <div className="text-xs text-emerald-300 mt-1">{data.stats.activeStudents} active</div>
                  </div>
                  <div className="glass-card rounded-2xl p-5 border border-cyan-400/20">
                    <div className="text-xs font-bold uppercase text-slate-400">Quiz Attempts</div>
                    <div className="text-3xl font-display font-bold text-cyan-300 mt-1">{data.stats.totalQuizAttempts}</div>
                    <div className="text-xs text-slate-400 mt-1">Verified server submissions</div>
                  </div>
                  <div className="glass-card rounded-2xl p-5 border border-yellow-400/20">
                    <div className="text-xs font-bold uppercase text-slate-400">Question Bank</div>
                    <div className="text-3xl font-display font-bold text-yellow-300 mt-1">
                      {data.stats.totalQuizQuestions + data.stats.totalPracticeQuestions}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      {data.stats.totalQuizQuestions} quiz • {data.stats.totalPracticeQuestions} practice
                    </div>
                  </div>
                  <div className="glass-card rounded-2xl p-5 border border-pink-400/20">
                    <div className="text-xs font-bold uppercase text-slate-400">Rank Alerts Sent</div>
                    <div className="text-3xl font-display font-bold text-pink-300 mt-1">{data.stats.emailsSent}</div>
                    <div className="text-xs text-slate-400 mt-1">Leaderboard updates only</div>
                  </div>
                </div>

                <div className="glass-card-strong rounded-3xl p-6 border border-white/15">
                  <h2 className="font-display font-bold text-xl mb-4">Topic-Wise Performance &amp; Participation</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-white/6 text-[11px] uppercase tracking-wider text-slate-300">
                        <tr>
                          <th className="py-3 px-4">Topic</th>
                          <th className="py-3 px-4 text-center">Participants</th>
                          <th className="py-3 px-4 text-center">Total Attempts</th>
                          <th className="py-3 px-4 text-center">Avg Score</th>
                          <th className="py-3 px-4 text-center">Avg Accuracy</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/8">
                        {data.topicStats.map((ts) => (
                          <tr key={ts.topic_id} className="hover:bg-white/5">
                            <td className="py-3 px-4 font-bold text-white flex items-center gap-2.5">
                              <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: ts.color }} />
                              {ts.topic_name}
                            </td>
                            <td className="py-3 px-4 text-center text-slate-200">{ts.unique_participants}</td>
                            <td className="py-3 px-4 text-center text-slate-300">{ts.total_attempts}</td>
                            <td className="py-3 px-4 text-center font-bold text-yellow-300">{ts.avg_score} / 150</td>
                            <td className="py-3 px-4 text-center font-bold text-cyan-300">{ts.avg_accuracy}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ========= STUDENTS ========= */}
            {tab === 'students' && (
              <div className="glass-card-strong rounded-3xl p-6 border border-white/15 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display font-bold text-xl">Registered Students ({filteredStudents.length})</h2>
                  <input
                    type="text"
                    value={studentQuery}
                    onChange={(e) => setStudentQuery(e.target.value)}
                    placeholder="Search name, email, or school..."
                    className="px-4 py-2 rounded-xl bg-white/8 border border-white/15 text-sm text-white placeholder:text-slate-400 w-full sm:w-72"
                  />
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-white/6 text-[11px] uppercase tracking-wider text-slate-300">
                      <tr>
                        <th className="py-3 px-4">Name</th>
                        <th className="py-3 px-4">Email</th>
                        <th className="py-3 px-4">Class / School</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8">
                      {filteredStudents.map((s) => (
                        <tr key={s.id} className="hover:bg-white/5">
                          <td className="py-3 px-4 font-bold text-white">{s.full_name}</td>
                          <td className="py-3 px-4 text-slate-300 text-xs">{s.email}</td>
                          <td className="py-3 px-4 text-slate-300 text-xs">
                            {s.student_class} {s.school_name ? `• ${s.school_name}` : ''}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                s.is_active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                              }`}
                            >
                              {s.is_active ? 'Active' : 'Disabled'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleToggleStudent(s)}
                              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                            >
                              {s.is_active ? 'Disable' : 'Enable'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ========= QUIZ QUESTIONS CRUD ========= */}
            {tab === 'questions' && (
              <div className="space-y-5">
                <div className="glass-card-strong rounded-3xl p-5 border border-white/15 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <label className="text-xs font-bold uppercase text-slate-400">Topic:</label>
                    <select
                      value={selectedTopicId}
                      onChange={(e) => setSelectedTopicId(Number(e.target.value))}
                      className="px-3.5 py-2 rounded-xl bg-slate-900 border border-white/20 text-white text-sm"
                    >
                      {data.topics.map((t) => (
                        <option key={t.id} value={t.id}>
                          #{t.wheel_order} {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingQ({
                        mode: 'create',
                        topic_id: selectedTopicId,
                        prompt: '',
                        options: ['', '', '', ''],
                        correct_option_index: 0,
                        explanation: '',
                        difficulty: 'medium',
                        time_limit_seconds: 60,
                      })
                    }
                    className="btn-quest btn-quest-mint px-4 py-2.5 text-xs sm:text-sm"
                  >
                    <Plus className="w-4 h-4" /> Add Quiz Question
                  </button>
                </div>

                {editingQ && (
                  <form onSubmit={handleSaveQuestion} className="glass-card-strong rounded-3xl p-6 border border-cyan-400/40 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold text-lg text-cyan-300">
                        {editingQ.mode === 'create' ? 'New Quiz Question' : 'Edit Quiz Question'}
                      </h3>
                      <button type="button" onClick={() => setEditingQ(null)} className="text-slate-400 hover:text-white cursor-pointer">
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Question Prompt</label>
                      <textarea
                        required
                        rows={2}
                        value={editingQ.prompt}
                        onChange={(e) => setEditingQ((p) => ({ ...p, prompt: e.target.value }))}
                        className="w-full p-3 rounded-xl bg-white/8 border border-white/15 text-white text-sm"
                      />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {editingQ.options.map((opt, i) => (
                        <div key={i}>
                          <label className="block text-xs font-bold text-slate-300 mb-1">Option {i + 1}</label>
                          <input
                            type="text"
                            required
                            value={opt}
                            onChange={(e) => {
                              const next = [...editingQ.options];
                              next[i] = e.target.value;
                              setEditingQ((p) => ({ ...p, options: next }));
                            }}
                            className="w-full px-3 py-2 rounded-xl bg-white/8 border border-white/15 text-white text-sm"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="grid sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">Correct Option</label>
                        <select
                          value={editingQ.correct_option_index}
                          onChange={(e) => setEditingQ((p) => ({ ...p, correct_option_index: Number(e.target.value) }))}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/20 text-white text-sm"
                        >
                          <option value={0}>Option 1</option>
                          <option value={1}>Option 2</option>
                          <option value={2}>Option 3</option>
                          <option value={3}>Option 4</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">Difficulty</label>
                        <select
                          value={editingQ.difficulty}
                          onChange={(e) => setEditingQ((p) => ({ ...p, difficulty: e.target.value }))}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/20 text-white text-sm"
                        >
                          <option value="easy">Easy</option>
                          <option value="medium">Medium</option>
                          <option value="hard">Hard</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">Timer (sec)</label>
                        <input
                          type="number"
                          min={10}
                          max={120}
                          value={editingQ.time_limit_seconds}
                          onChange={(e) => setEditingQ((p) => ({ ...p, time_limit_seconds: Number(e.target.value) }))}
                          className="w-full px-3 py-2 rounded-xl bg-white/8 border border-white/15 text-white text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Explanation</label>
                      <textarea
                        required
                        rows={2}
                        value={editingQ.explanation}
                        onChange={(e) => setEditingQ((p) => ({ ...p, explanation: e.target.value }))}
                        className="w-full p-3 rounded-xl bg-white/8 border border-white/15 text-white text-sm"
                      />
                    </div>
                    <button type="submit" disabled={busy} className="btn-quest btn-quest-primary px-6 py-2.5 text-sm">
                      Save Question
                    </button>
                  </form>
                )}

                <div className="space-y-3">
                  {filteredQuizQuestions.map((q) => (
                    <div key={q.id} className="glass-card rounded-2xl p-4 border border-white/10 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-400 mb-1">
                          Q#{q.order_index} • {q.difficulty} • {q.time_limit_seconds}s
                        </div>
                        <div className="font-bold text-white text-sm mb-1.5">{q.prompt}</div>
                        <div className="flex flex-wrap gap-2 text-xs">
                          {(q.options || []).map((o, idx) => (
                            <span
                              key={idx}
                              className={`px-2 py-0.5 rounded-md ${
                                idx === q.correct_option_index
                                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 font-bold'
                                  : 'bg-white/6 text-slate-300'
                              }`}
                            >
                              {o}
                            </span>
                          ))}
                        </div>
                        <div className="text-xs text-slate-400 mt-1.5">{q.explanation}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingQ({ mode: 'edit', ...q })}
                          className="p-2 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                          title="Edit"
                        >
                          <Edit3 className="w-4 h-4 text-cyan-300" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="p-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4 text-rose-300" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ========= LEARNING MATERIALS ========= */}
            {tab === 'materials' && (
              <div className="space-y-4">
                {editingMat && (
                  <form onSubmit={handleSaveMaterial} className="glass-card-strong rounded-3xl p-6 border border-violet-400/40 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold text-lg text-violet-300">Edit Learning Material</h3>
                      <button type="button" onClick={() => setEditingMat(null)} className="text-slate-400 hover:text-white cursor-pointer">
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Introduction</label>
                      <textarea
                        rows={3}
                        value={editingMat.introduction}
                        onChange={(e) => setEditingMat((p) => ({ ...p, introduction: e.target.value }))}
                        className="w-full p-3 rounded-xl bg-white/8 border border-white/15 text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Simple Definition</label>
                      <textarea
                        rows={2}
                        value={editingMat.definition}
                        onChange={(e) => setEditingMat((p) => ({ ...p, definition: e.target.value }))}
                        className="w-full p-3 rounded-xl bg-white/8 border border-white/15 text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Source Attribution Note</label>
                      <input
                        type="text"
                        value={editingMat.source_attribution}
                        onChange={(e) => setEditingMat((p) => ({ ...p, source_attribution: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/8 border border-white/15 text-white text-sm"
                      />
                    </div>
                    <button type="submit" disabled={busy} className="btn-quest btn-quest-primary px-6 py-2.5 text-sm">
                      Save Learning Content
                    </button>
                  </form>
                )}

                <div className="grid md:grid-cols-2 gap-4">
                  {data.topics.map((t) => {
                    const mat = data.learningMaterials.find((m) => m.topic_id === t.id);
                    return (
                      <div key={t.id} className="glass-card rounded-2xl p-5 border border-white/10">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div>
                            <div className="text-xs font-bold text-slate-400">Topic #{t.wheel_order}</div>
                            <h3 className="font-display font-bold text-lg text-white">{t.name}</h3>
                          </div>
                          {mat && (
                            <button
                              type="button"
                              onClick={() => setEditingMat({ ...mat })}
                              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Edit
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-slate-300 line-clamp-2 mb-2">{mat?.definition || 'No material yet'}</p>
                        <div className="text-[11px] text-slate-400">
                          {(mat?.rules || []).length} rules • {(mat?.examples || []).length} examples •{' '}
                          {(mat?.common_mistakes || []).length} common mistakes
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ========= LEADERBOARD & HISTORY ========= */}
            {tab === 'leaderboard' && (
              <div className="space-y-6">
                <div className="glass-card-strong rounded-3xl p-6 border border-white/15">
                  <h2 className="font-display font-bold text-xl mb-4">Overall Leaderboard</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-white/6 text-[11px] uppercase text-slate-300">
                        <tr>
                          <th className="py-3 px-4">Rank</th>
                          <th className="py-3 px-4">Student</th>
                          <th className="py-3 px-4 text-right">Points</th>
                          <th className="py-3 px-4 text-center">Topics</th>
                          <th className="py-3 px-4 text-center">Accuracy</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/8">
                        {data.overallLeaderboard.map((r) => (
                          <tr key={r.student_id}>
                            <td className="py-3 px-4 font-display font-bold">#{r.rank}</td>
                            <td className="py-3 px-4 font-bold text-white">{r.student_name}</td>
                            <td className="py-3 px-4 text-right font-bold text-yellow-300">{r.total_points}</td>
                            <td className="py-3 px-4 text-center text-emerald-300">{r.topics_completed}/11</td>
                            <td className="py-3 px-4 text-center text-cyan-200">{Number(r.average_accuracy).toFixed(1)}%</td>
                          </tr>
                        ))}
                        {data.overallLeaderboard.length === 0 && (
                          <tr>
                            <td colSpan={5} className="py-6 text-center text-slate-400">No leaderboard entries yet.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="glass-card-strong rounded-3xl p-6 border border-white/15">
                  <h2 className="font-display font-bold text-xl mb-4">Recent Verified Quiz Attempts</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-white/6 text-[11px] uppercase text-slate-300">
                        <tr>
                          <th className="py-3 px-4">Student</th>
                          <th className="py-3 px-4">Topic</th>
                          <th className="py-3 px-4 text-center">Score</th>
                          <th className="py-3 px-4 text-center">Time</th>
                          <th className="py-3 px-4 text-right">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/8">
                        {data.recentAttempts.slice(0, 25).map((a) => (
                          <tr key={a.id}>
                            <td className="py-3 px-4 text-white font-bold">{a.students?.full_name || 'Student'}</td>
                            <td className="py-3 px-4 text-slate-300">{a.topics?.name || `Topic #${a.topic_id}`}</td>
                            <td className="py-3 px-4 text-center font-bold text-yellow-300">{a.score_points}</td>
                            <td className="py-3 px-4 text-center text-cyan-200">{formatDuration(a.time_taken_seconds)}</td>
                            <td className="py-3 px-4 text-right text-xs text-slate-400">{formatDateTime(a.completed_at)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ========= EMAIL LOGS ========= */}
            {tab === 'emails' && (
              <div className="glass-card-strong rounded-3xl p-6 border border-white/15">
                <h2 className="font-display font-bold text-xl mb-1">Leaderboard Email Notification Logs</h2>
                <p className="text-xs text-slate-400 mb-4">
                  Triggered ONLY on significant leaderboard updates (Rank #1, Top 3 entries, Overall Top 3, or Rank jump ≥ 2).
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-white/6 text-[11px] uppercase text-slate-300">
                      <tr>
                        <th className="py-3 px-4">Event</th>
                        <th className="py-3 px-4">Student</th>
                        <th className="py-3 px-4">Board</th>
                        <th className="py-3 px-4 text-center">Rank Change</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-right">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8">
                      {data.emailLogs.map((l) => (
                        <tr key={l.id}>
                          <td className="py-3 px-4 text-xs font-bold text-fuchsia-200">{l.event_type}</td>
                          <td className="py-3 px-4">
                            <div className="text-white font-bold text-xs">{l.student_name}</div>
                            <div className="text-[11px] text-slate-400">{l.student_email}</div>
                          </td>
                          <td className="py-3 px-4 text-slate-200 text-xs">{l.topic_name}</td>
                          <td className="py-3 px-4 text-center text-xs font-bold text-yellow-300">
                            {l.previous_rank ? `#${l.previous_rank}` : 'New'} → #{l.new_rank}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                l.status === 'sent'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : l.status === 'failed'
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'bg-amber-500/20 text-amber-200'
                              }`}
                            >
                              {l.status}
                            </span>
                            {l.error_message && <div className="text-[10px] text-slate-400 mt-0.5 max-w-[160px] truncate">{l.error_message}</div>}
                          </td>
                          <td className="py-3 px-4 text-right text-xs text-slate-400">{formatDateTime(l.sent_at)}</td>
                        </tr>
                      ))}
                      {data.emailLogs.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-6 text-center text-slate-400">
                            No leaderboard notification events recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
