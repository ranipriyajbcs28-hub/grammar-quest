import { requireAdminUser } from '../_lib/supabaseAdmin.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const auth = await requireAdminUser(req);
    if (auth.error) {
      return res.status(auth.status).json({ error: auth.error });
    }

    const { supabase } = auth;
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { entity, action, id, payload } = body;

    if (!entity || !action) {
      return res.status(400).json({ error: 'Missing entity or action' });
    }

    // 1. Students management
    if (entity === 'student') {
      if (action === 'toggle_active') {
        const { data, error } = await supabase
          .from('students')
          .update({ is_active: Boolean(payload?.is_active) })
          .eq('id', id)
          .select()
          .single();
        if (error) return res.status(400).json({ error: error.message });
        return res.status(200).json({ ok: true, data });
      }
      if (action === 'update') {
        const { data, error } = await supabase
          .from('students')
          .update({
            full_name: payload?.full_name,
            student_class: payload?.student_class,
            school_name: payload?.school_name,
          })
          .eq('id', id)
          .select()
          .single();
        if (error) return res.status(400).json({ error: error.message });
        return res.status(200).json({ ok: true, data });
      }
    }

    // 2. Topics management
    if (entity === 'topic' && action === 'update') {
      const { data, error } = await supabase
        .from('topics')
        .update({
          name: payload?.name,
          short_name: payload?.short_name,
          description: payload?.description,
          source_note: payload?.source_note,
          color: payload?.color,
          is_active: payload?.is_active ?? true,
        })
        .eq('id', id)
        .select()
        .single();
      if (error) return res.status(400).json({ error: error.message });
      return res.status(200).json({ ok: true, data });
    }

    // 3. Learning Materials CRUD
    if (entity === 'learning_material' && action === 'upsert') {
      const { data, error } = await supabase
        .from('learning_materials')
        .upsert(
          {
            topic_id: Number(payload?.topic_id),
            introduction: payload?.introduction,
            definition: payload?.definition,
            rules: payload?.rules || [],
            examples: payload?.examples || [],
            common_mistakes: payload?.common_mistakes || [],
            remember_points: payload?.remember_points || [],
            source_attribution: payload?.source_attribution || 'Supplementary material',
            is_textbook_based: Boolean(payload?.is_textbook_based),
          },
          { onConflict: 'topic_id' }
        )
        .select()
        .single();
      if (error) return res.status(400).json({ error: error.message });
      return res.status(200).json({ ok: true, data });
    }

    // 4. Quiz Questions CRUD
    if (entity === 'quiz_question') {
      if (action === 'create') {
        const opts = Array.isArray(payload?.options) ? payload.options.map((o) => String(o).trim()) : [];
        if (opts.length !== 4) return res.status(400).json({ error: 'Exactly 4 options are required' });

        // Find next order_index
        const { data: maxRow } = await supabase
          .from('quiz_questions')
          .select('order_index')
          .eq('topic_id', Number(payload.topic_id))
          .order('order_index', { ascending: false })
          .limit(1)
          .maybeSingle();

        const { data, error } = await supabase
          .from('quiz_questions')
          .insert({
            topic_id: Number(payload.topic_id),
            prompt: String(payload.prompt).trim(),
            options: opts,
            correct_option_index: Number(payload.correct_option_index),
            explanation: String(payload.explanation || '').trim(),
            difficulty: payload.difficulty || 'medium',
            time_limit_seconds: Number(payload.time_limit_seconds || 25),
            order_index: (maxRow?.order_index || 0) + 1,
            is_active: true,
          })
          .select()
          .single();
        if (error) return res.status(400).json({ error: error.message });
        return res.status(200).json({ ok: true, data });
      }

      if (action === 'update') {
        const opts = Array.isArray(payload?.options) ? payload.options.map((o) => String(o).trim()) : [];
        if (opts.length !== 4) return res.status(400).json({ error: 'Exactly 4 options are required' });
        const { data, error } = await supabase
          .from('quiz_questions')
          .update({
            prompt: String(payload.prompt).trim(),
            options: opts,
            correct_option_index: Number(payload.correct_option_index),
            explanation: String(payload.explanation || '').trim(),
            difficulty: payload.difficulty || 'medium',
            time_limit_seconds: Number(payload.time_limit_seconds || 25),
            is_active: payload.is_active ?? true,
          })
          .eq('id', id)
          .select()
          .single();
        if (error) return res.status(400).json({ error: error.message });
        return res.status(200).json({ ok: true, data });
      }

      if (action === 'delete') {
        const { error } = await supabase.from('quiz_questions').delete().eq('id', id);
        if (error) return res.status(400).json({ error: error.message });
        return res.status(200).json({ ok: true });
      }
    }

    // 5. Practice Questions CRUD
    if (entity === 'practice_question') {
      if (action === 'delete') {
        const { error } = await supabase.from('practice_questions').delete().eq('id', id);
        if (error) return res.status(400).json({ error: error.message });
        return res.status(200).json({ ok: true });
      }
      if (action === 'update') {
        const { data, error } = await supabase
          .from('practice_questions')
          .update({
            prompt: String(payload.prompt).trim(),
            correct_answer: String(payload.correct_answer).trim(),
            explanation: String(payload.explanation || '').trim(),
            options: payload.options || null,
            is_active: payload.is_active ?? true,
          })
          .eq('id', id)
          .select()
          .single();
        if (error) return res.status(400).json({ error: error.message });
        return res.status(200).json({ ok: true, data });
      }
    }

    return res.status(400).json({ error: `Unsupported operation: ${entity}/${action}` });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Admin operation failed' });
  }
}
