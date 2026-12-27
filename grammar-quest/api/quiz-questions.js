import { requireAuthenticatedUser } from './_lib/supabaseAdmin.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const auth = await requireAuthenticatedUser(req);
    if (auth.error) {
      return res.status(auth.status).json({ error: auth.error });
    }

    const topicId = Number(req.query?.topicId);
    if (!Number.isInteger(topicId) || topicId < 1) {
      return res.status(400).json({ error: 'Invalid topicId parameter' });
    }

    // Explicitly exclude correct_option_index and explanation so answers cannot be snooped
    const { data, error } = await auth.supabase
      .from('quiz_questions')
      .select('id, topic_id, prompt, options, difficulty, time_limit_seconds, order_index')
      .eq('topic_id', topicId)
      .eq('is_active', true)
      .order('order_index', { ascending: true });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(200).json({ questions: data || [] });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Failed to load quiz questions' });
  }
}
