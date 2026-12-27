import { ADMIN_EMAIL } from './supabaseAdmin.js';

/**
 * Pure helper: triggers a leaderboard notification email to ADMIN_EMAIL
 * (rekhaganesh2008@gmail.com) EVERY TIME the leaderboard is updated
 * (i.e., when a student posts a new entry, higher score, or faster tie-break time).
 */
export function detectLeaderboardEvents(result) {
  const {
    attempt_id,
    topic_id,
    topic_name,
    previous_topic_rank,
    new_topic_rank,
    previous_overall_rank,
    new_overall_rank,
    score_points,
    overall_points,
    is_new_best,
  } = result;

  if (!is_new_best) {
    return [];
  }

  let event_type = 'leaderboard_updated';
  let headline = `Leaderboard Updated – ${topic_name}`;

  if (new_topic_rank === 1 && previous_topic_rank !== 1) {
    event_type = 'topic_rank_1';
    headline = `New Rank #1 in ${topic_name}!`;
  } else if (
    new_topic_rank &&
    new_topic_rank <= 3 &&
    (previous_topic_rank === null || previous_topic_rank === undefined || previous_topic_rank > 3 || new_topic_rank < previous_topic_rank)
  ) {
    event_type = 'topic_top_3';
    headline = `Top 3 Entry in ${topic_name} (Rank #${new_topic_rank})`;
  } else if (
    new_topic_rank &&
    previous_topic_rank &&
    previous_topic_rank - new_topic_rank >= 2
  ) {
    event_type = 'topic_rank_climb';
    headline = `Rank Jump in ${topic_name} (#${previous_topic_rank} → #${new_topic_rank})`;
  } else if (new_overall_rank === 1 && previous_overall_rank !== 1) {
    event_type = 'overall_rank_1';
    headline = `New Overall Rank #1 Leader! (via ${topic_name})`;
  } else if (
    new_overall_rank &&
    new_overall_rank <= 3 &&
    (previous_overall_rank === null || previous_overall_rank === undefined || previous_overall_rank > 3 || new_overall_rank < previous_overall_rank)
  ) {
    event_type = 'overall_top_3';
    headline = `Overall Top 3 Change (Rank #${new_overall_rank}) via ${topic_name}`;
  }

  return [
    {
      event_type,
      dedupe_key: `lb_update_${topic_id}_${result.student_id}_${attempt_id}`,
      board_label: `${topic_name} Leaderboard`,
      topic_id,
      previous_rank: previous_topic_rank ?? null,
      new_rank: new_topic_rank ?? 0,
      points_earned: score_points,
      overall_points: overall_points ?? 0,
      headline,
    },
  ];
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatSecs(sec) {
  const s = Math.max(0, Math.round(Number(sec || 0)));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return m ? `${m}m ${String(rem).padStart(2, '0')}s` : `${rem}s`;
}

function renderStandingsTable(rows, scoreKey, timeKey) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return '<p style="color:#94a3b8;font-size:13px;">No entries yet.</p>';
  }
  const bodyRows = rows.slice(0, 15).map(
    (r) => `
      <tr>
        <td style="padding:8px 10px;border-bottom:1px solid #334155;color:#fde047;font-weight:700;">#${escapeHtml(r.rank)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #334155;color:#f8fafc;">${escapeHtml(r.student_name || 'Student')}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #334155;color:#34d399;font-weight:700;">${escapeHtml(r[scoreKey] ?? 0)} pts</td>
        <td style="padding:8px 10px;border-bottom:1px solid #334155;color:#cbd5e1;">${escapeHtml(formatSecs(r[timeKey]))}</td>
      </tr>`
  ).join('');

  return `
    <table style="width:100%;border-collapse:collapse;background:#1e293b;border-radius:10px;overflow:hidden;margin:8px 0 18px;">
      <thead>
        <tr style="background:#0f172a;text-align:left;font-size:12px;color:#94a3b8;">
          <th style="padding:8px 10px;">Rank</th>
          <th style="padding:8px 10px;">Student</th>
          <th style="padding:8px 10px;">Score</th>
          <th style="padding:8px 10px;">Time</th>
        </tr>
      </thead>
      <tbody>${bodyRows}</tbody>
    </table>
  `;
}

function buildEmailHtml({ event, result, topicRows, overallRows, timestamp }) {
  const prevRankText = event.previous_rank ? `#${event.previous_rank}` : 'Unranked (New Entry)';
  const overallRankText = result.new_overall_rank ? `#${result.new_overall_rank}` : '—';
  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 640px; margin: 0 auto; background: #0f172a; color: #f8fafc; border-radius: 16px; overflow: hidden; border: 1px solid #334155;">
      <div style="background: linear-gradient(135deg, #7c3aed, #ec4899); padding: 24px 28px;">
        <div style="font-size: 12px; letter-spacing: 1.5px; text-transform: uppercase; opacity: 0.9;">GRAMMAR QUEST – Updated Leaderboard</div>
        <h1 style="margin: 8px 0 0; font-size: 22px; color: #ffffff;">🏆 ${escapeHtml(event.headline)}</h1>
      </div>
      <div style="padding: 24px 28px;">
        <table style="width: 100%; border-collapse: collapse; background: #1e293b; border-radius: 12px; overflow: hidden; margin-bottom: 20px;">
          <tr>
            <td style="padding: 10px 14px; color: #94a3b8; font-size: 13px; border-bottom: 1px solid #334155;">Student</td>
            <td style="padding: 10px 14px; color: #f8fafc; font-weight: 600; font-size: 14px; border-bottom: 1px solid #334155;">${escapeHtml(result.student_name)} (${escapeHtml(result.student_email)})</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; color: #94a3b8; font-size: 13px; border-bottom: 1px solid #334155;">Topic Rank</td>
            <td style="padding: 10px 14px; color: #34d399; font-weight: 700; font-size: 14px; border-bottom: 1px solid #334155;">${escapeHtml(prevRankText)} → #${escapeHtml(event.new_rank)}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; color: #94a3b8; font-size: 13px; border-bottom: 1px solid #334155;">Overall Rank</td>
            <td style="padding: 10px 14px; color: #67e8f9; font-weight: 700; font-size: 14px; border-bottom: 1px solid #334155;">${escapeHtml(overallRankText)} (${escapeHtml(event.overall_points)} total pts)</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; color: #94a3b8; font-size: 13px; border-bottom: 1px solid #334155;">Quiz Score</td>
            <td style="padding: 10px 14px; color: #fde047; font-weight: 700; font-size: 14px; border-bottom: 1px solid #334155;">${escapeHtml(event.points_earned)} pts • ${escapeHtml(result.accuracy_percent ?? 0)}% • ${escapeHtml(formatSecs(result.time_taken_seconds))}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; color: #94a3b8; font-size: 13px;">Updated At</td>
            <td style="padding: 10px 14px; color: #cbd5e1; font-size: 13px;">${escapeHtml(timestamp)}</td>
          </tr>
        </table>
        <h3 style="color: #fde047; margin: 16px 0 6px; font-size: 15px;">Updated ${escapeHtml(event.board_label)}</h3>
        ${renderStandingsTable(topicRows, 'best_score_points', 'best_time_seconds')}
        <h3 style="color: #67e8f9; margin: 16px 0 6px; font-size: 15px;">Updated Overall Leaderboard</h3>
        ${renderStandingsTable(overallRows, 'total_points', 'total_best_time_seconds')}
        <p style="margin: 18px 0 0; font-size: 12px; color: #64748b;">
          Sent automatically to ${escapeHtml(ADMIN_EMAIL)} on every GRAMMAR QUEST leaderboard update.
        </p>
      </div>
    </div>
  `;
}

/**
 * Safely sends updated leaderboard email notifications via Resend on every leaderboard update.
 * Logs every event into email_notification_logs and NEVER throws to break quiz submission.
 */
export async function sendLeaderboardNotifications(supabase, quizResult) {
  const events = detectLeaderboardEvents(quizResult);
  if (events.length === 0) return [];

  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'Grammar Quest <onboarding@resend.dev>';
  const recipient = ADMIN_EMAIL;
  const timestamp = new Date(quizResult.completed_at || Date.now()).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  }) + ' IST';

  let topicRows = [];
  let overallRows = [];
  try {
    const [{ data: tRows }, { data: oRows }] = await Promise.all([
      supabase
        .from('v_topic_leaderboard_ranked')
        .select('rank, student_name, best_score_points, best_time_seconds')
        .eq('topic_id', quizResult.topic_id)
        .order('rank', { ascending: true })
        .limit(15),
      supabase
        .from('v_overall_leaderboard_ranked')
        .select('rank, student_name, total_points, total_best_time_seconds')
        .order('rank', { ascending: true })
        .limit(15),
    ]);
    topicRows = tRows || [];
    overallRows = oRows || [];
  } catch {
    // Non-fatal: still send the notification summary even if standings snapshot fails
  }

  const outcomes = [];

  for (const event of events) {
    const { data: existing } = await supabase
      .from('email_notification_logs')
      .select('id')
      .eq('dedupe_key', event.dedupe_key)
      .maybeSingle();

    if (existing) {
      outcomes.push({ event: event.event_type, status: 'skipped_duplicate' });
      continue;
    }

    let status = 'skipped';
    let providerMessageId = null;
    let errorMessage = null;

    if (!resendApiKey) {
      status = 'skipped';
      errorMessage = 'RESEND_API_KEY not configured in server environment variables.';
    } else {
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [recipient],
            subject: `[Grammar Quest] ${event.headline} – ${quizResult.student_name}`,
            html: buildEmailHtml({
              event,
              result: quizResult,
              topicRows,
              overallRows,
              timestamp,
            }),
          }),
        });

        const payload = await res.json().catch(() => ({}));
        if (res.ok && payload?.id) {
          status = 'sent';
          providerMessageId = payload.id;
        } else {
          status = 'failed';
          errorMessage = payload?.message || `Resend HTTP ${res.status}`;
        }
      } catch (err) {
        status = 'failed';
        errorMessage = err?.message || 'Unexpected email delivery error';
      }
    }

    await supabase.from('email_notification_logs').insert({
      event_type: event.event_type,
      dedupe_key: event.dedupe_key,
      recipient_email: recipient,
      student_id: quizResult.student_id,
      student_name: quizResult.student_name,
      student_email: quizResult.student_email,
      topic_id: event.topic_id,
      topic_name: event.board_label,
      previous_rank: event.previous_rank,
      new_rank: event.new_rank,
      points_earned: event.points_earned,
      status,
      provider_message_id: providerMessageId,
      error_message: errorMessage,
    });

    outcomes.push({ event: event.event_type, status });
  }

  return outcomes;
}
