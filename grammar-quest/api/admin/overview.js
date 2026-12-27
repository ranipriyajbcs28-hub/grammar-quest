import { requireAdminUser } from '../_lib/supabaseAdmin.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const auth = await requireAdminUser(req);
    if (auth.error) {
      return res.status(auth.status).json({ error: auth.error });
    }

    const { supabase } = auth;

    const [
      studentsRes,
      topicsRes,
      learningRes,
      practiceRes,
      quizRes,
      attemptsRes,
      overallLbRes,
      topicLbRes,
      emailLogsRes,
    ] = await Promise.all([
      supabase.from('students').select('*').order('created_at', { ascending: false }),
      supabase.from('topics').select('*').order('wheel_order', { ascending: true }),
      supabase.from('learning_materials').select('*').order('topic_id', { ascending: true }),
      supabase.from('practice_questions').select('*').order('topic_id', { ascending: true }).order('order_index', { ascending: true }),
      supabase.from('quiz_questions').select('*').order('topic_id', { ascending: true }).order('order_index', { ascending: true }),
      supabase.from('quiz_attempts').select('*, students(full_name, email), topics(name)').order('completed_at', { ascending: false }).limit(200),
      supabase.from('v_overall_leaderboard_ranked').select('*').order('rank', { ascending: true }),
      supabase.from('v_topic_leaderboard_ranked').select('*').order('topic_id', { ascending: true }).order('rank', { ascending: true }),
      supabase.from('email_notification_logs').select('*').order('sent_at', { ascending: false }).limit(100),
    ]);

    const students = studentsRes.data || [];
    const attempts = attemptsRes.data || [];
    const topics = topicsRes.data || [];

    // Aggregate topic-wise quiz performance stats
    const topicStats = topics.map((t) => {
      const topicAttempts = attempts.filter((a) => a.topic_id === t.id);
      const uniqueParticipants = new Set(topicAttempts.map((a) => a.student_id)).size;
      const avgAccuracy =
        topicAttempts.length > 0
          ? Number((topicAttempts.reduce((sum, a) => sum + Number(a.accuracy_percent || 0), 0) / topicAttempts.length).toFixed(1))
          : 0;
      const avgScore =
        topicAttempts.length > 0
          ? Number((topicAttempts.reduce((sum, a) => sum + Number(a.score_points || 0), 0) / topicAttempts.length).toFixed(1))
          : 0;
      return {
        topic_id: t.id,
        topic_name: t.name,
        color: t.color,
        total_attempts: topicAttempts.length,
        unique_participants: uniqueParticipants,
        avg_accuracy: avgAccuracy,
        avg_score: avgScore,
      };
    });

    return res.status(200).json({
      stats: {
        totalStudents: students.length,
        activeStudents: students.filter((s) => s.is_active).length,
        totalQuizAttempts: attempts.length,
        totalTopics: topics.length,
        totalQuizQuestions: (quizRes.data || []).length,
        totalPracticeQuestions: (practiceRes.data || []).length,
        emailsSent: (emailLogsRes.data || []).filter((e) => e.status === 'sent').length,
      },
      students,
      topics,
      topicStats,
      learningMaterials: learningRes.data || [],
      practiceQuestions: practiceRes.data || [],
      quizQuestions: quizRes.data || [],
      recentAttempts: attempts,
      overallLeaderboard: overallLbRes.data || [],
      topicLeaderboard: topicLbRes.data || [],
      emailLogs: emailLogsRes.data || [],
    });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Failed to load admin overview' });
  }
}
