import { requireAuthenticatedUser } from './_lib/supabaseAdmin.js';
import { sendLeaderboardNotifications } from './_lib/email.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const auth = await requireAuthenticatedUser(req);
    if (auth.error) {
      return res.status(auth.status).json({ error: auth.error });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const topicId = Number(body.topicId);
    const timeTakenSeconds = Number(body.timeTakenSeconds);
    const answers = Array.isArray(body.answers) ? body.answers : [];

    if (!Number.isInteger(topicId) || topicId < 1) {
      return res.status(400).json({ error: 'Invalid topicId' });
    }

    if (!Number.isFinite(timeTakenSeconds) || timeTakenSeconds < 1) {
      return res.status(400).json({ error: 'Invalid timeTakenSeconds' });
    }

    // Sanitize answers array (never accept client-provided scores or correctness flags!)
    const sanitizedAnswers = answers.map((a) => ({
      question_id: String(a.questionId || a.question_id || ''),
      selected_option_index:
        a.selectedOptionIndex === null || a.selectedOptionIndex === undefined
          ? a.selected_option_index === null || a.selected_option_index === undefined
            ? null
            : Number(a.selected_option_index)
          : Number(a.selectedOptionIndex),
      time_spent_seconds: Math.max(0, Math.min(180, Number(a.timeSpentSeconds ?? a.time_spent_seconds ?? 0))),
    }));

    const { data: result, error: rpcError } = await auth.supabase.rpc('record_verified_quiz_attempt', {
      p_student_id: auth.user.id,
      p_topic_id: topicId,
      p_answers: sanitizedAnswers,
      p_time_taken_seconds: Math.round(timeTakenSeconds),
    });

    if (rpcError) {
      return res.status(400).json({ error: rpcError.message });
    }

    // Safely dispatch leaderboard-only email notifications (never fails quiz submission!)
    let notifications = [];
    try {
      notifications = await sendLeaderboardNotifications(auth.supabase, result);
    } catch (emailErr) {
      console.error('Leaderboard email notification failed (non-fatal):', emailErr?.message);
    }

    return res.status(200).json({
      ok: true,
      result,
      notifications,
    });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Failed to submit quiz' });
  }
}
