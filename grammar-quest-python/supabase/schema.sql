-- ==============================================================================
-- GRAMMAR QUEST – Spin, Learn & Win!
-- Complete PostgreSQL Schema, RLS Policies, Views & Atomic Scoring Functions
-- Target: Supabase (PostgreSQL 15+)
-- ==============================================================================

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Utility: updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ==============================================================================
-- 3. CORE TABLES
-- ==============================================================================

-- 3.1 Students (1:1 with auth.users)
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  email TEXT NOT NULL UNIQUE,
  student_class TEXT NOT NULL DEFAULT '10th Standard',
  school_name TEXT DEFAULT '',
  avatar_color TEXT NOT NULL DEFAULT '#8b5cf6',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_students_email ON public.students (lower(email));
CREATE INDEX IF NOT EXISTS idx_students_active ON public.students (is_active);

DROP TRIGGER IF EXISTS trg_students_updated_at ON public.students;
CREATE TRIGGER trg_students_updated_at
  BEFORE UPDATE ON public.students
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3.2 Admin Users (Strict backend role table)
-- Only emails seeded here may hold admin privileges.
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed the sole authorized administrator email
INSERT INTO public.admin_users (email, role, is_active)
VALUES ('rekhaganesh2008@gmail.com', 'admin', TRUE)
ON CONFLICT (email) DO NOTHING;

-- SECURITY DEFINER helper: verifies authenticated user is an active admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE au.is_active = TRUE
      AND (
        au.user_id = auth.uid()
        OR lower(au.email) = lower(COALESCE(auth.jwt() ->> 'email', ''))
      )
      AND lower(au.email) = 'rekhaganesh2008@gmail.com'
  );
$$;

-- Automatically link auth.users row to students (and admin_users if matched) on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT;
  v_class TEXT;
  v_school TEXT;
BEGIN
  v_name := COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''), split_part(NEW.email, '@', 1));
  v_class := COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'student_class'), ''), '10th Standard');
  v_school := COALESCE(trim(NEW.raw_user_meta_data ->> 'school_name'), '');

  INSERT INTO public.students (id, full_name, email, student_class, school_name)
  VALUES (NEW.id, v_name, lower(NEW.email), v_class, v_school)
  ON CONFLICT (id) DO NOTHING;

  -- Link admin user_id strictly if their email already exists in admin_users
  UPDATE public.admin_users
  SET user_id = NEW.id
  WHERE lower(email) = lower(NEW.email)
    AND user_id IS NULL;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3.3 Topics (Exactly 11 English Grammar Topics)
CREATE TABLE IF NOT EXISTS public.topics (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  short_name TEXT NOT NULL,
  wheel_order INT NOT NULL UNIQUE CHECK (wheel_order BETWEEN 1 AND 11),
  color TEXT NOT NULL,
  accent_color TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'BookOpen',
  description TEXT NOT NULL,
  source_note TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_topics_updated_at ON public.topics;
CREATE TRIGGER trg_topics_updated_at
  BEFORE UPDATE ON public.topics
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3.4 Learning Materials (Dashboard 1 – Learn)
CREATE TABLE IF NOT EXISTS public.learning_materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id INT NOT NULL UNIQUE REFERENCES public.topics(id) ON DELETE CASCADE,
  introduction TEXT NOT NULL,
  definition TEXT NOT NULL,
  rules JSONB NOT NULL DEFAULT '[]'::jsonb,
  examples JSONB NOT NULL DEFAULT '[]'::jsonb,
  common_mistakes JSONB NOT NULL DEFAULT '[]'::jsonb,
  remember_points JSONB NOT NULL DEFAULT '[]'::jsonb,
  source_attribution TEXT NOT NULL,
  is_textbook_based BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_learning_materials_updated_at ON public.learning_materials;
CREATE TRIGGER trg_learning_materials_updated_at
  BEFORE UPDATE ON public.learning_materials
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3.5 Practice Questions (Dashboard 2 – 10 per topic, distinct from quiz)
CREATE TABLE IF NOT EXISTS public.practice_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id INT NOT NULL REFERENCES public.topics(id) ON DELETE CASCADE,
  question_type TEXT NOT NULL CHECK (question_type IN ('mcq', 'fill_blank', 'match', 'correction')),
  prompt TEXT NOT NULL,
  options JSONB,
  match_pairs JSONB,
  correct_answer TEXT NOT NULL,
  explanation TEXT NOT NULL,
  order_index INT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (topic_id, order_index)
);

CREATE INDEX IF NOT EXISTS idx_practice_topic ON public.practice_questions (topic_id, order_index);

-- 3.6 Quiz Questions (Dashboard 3 – 15 per topic, MCQ only)
CREATE TABLE IF NOT EXISTS public.quiz_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id INT NOT NULL REFERENCES public.topics(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  options JSONB NOT NULL CHECK (jsonb_array_length(options) = 4),
  correct_option_index INT NOT NULL CHECK (correct_option_index BETWEEN 0 AND 3),
  explanation TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  time_limit_seconds INT NOT NULL DEFAULT 25 CHECK (time_limit_seconds BETWEEN 10 AND 120),
  order_index INT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (topic_id, order_index)
);

CREATE INDEX IF NOT EXISTS idx_quiz_topic ON public.quiz_questions (topic_id, order_index);

-- Safe view for students (hides correct_option_index and explanation before quiz submission!)
CREATE OR REPLACE VIEW public.public_quiz_questions AS
SELECT
  id,
  topic_id,
  prompt,
  options,
  difficulty,
  time_limit_seconds,
  order_index
FROM public.quiz_questions
WHERE is_active = TRUE;

-- 3.7 Topic Progress (enforces Learn -> Practice -> Final Quiz flow)
CREATE TABLE IF NOT EXISTS public.topic_progress (
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  topic_id INT NOT NULL REFERENCES public.topics(id) ON DELETE CASCADE,
  learn_completed BOOLEAN NOT NULL DEFAULT FALSE,
  learn_completed_at TIMESTAMPTZ,
  practice_completed BOOLEAN NOT NULL DEFAULT FALSE,
  practice_best_correct INT NOT NULL DEFAULT 0,
  practice_attempts INT NOT NULL DEFAULT 0,
  practice_completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (student_id, topic_id)
);

-- 3.8 Spin Activity History
CREATE TABLE IF NOT EXISTS public.spin_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  topic_id INT NOT NULL REFERENCES public.topics(id) ON DELETE CASCADE,
  wheel_angle NUMERIC(10, 2),
  spun_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_spin_history_student ON public.spin_history (student_id, spun_at DESC);

-- 3.9 Quiz Attempts (Stores every valid final quiz attempt)
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  topic_id INT NOT NULL REFERENCES public.topics(id) ON DELETE CASCADE,
  total_questions INT NOT NULL CHECK (total_questions > 0),
  correct_answers INT NOT NULL CHECK (correct_answers >= 0),
  wrong_answers INT NOT NULL CHECK (wrong_answers >= 0),
  accuracy_percent NUMERIC(5, 2) NOT NULL CHECK (accuracy_percent BETWEEN 0 AND 100),
  score_points INT NOT NULL CHECK (score_points >= 0),
  time_taken_seconds INT NOT NULL CHECK (time_taken_seconds >= 1),
  is_best_score BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_student_topic ON public.quiz_attempts (student_id, topic_id, completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_topic_score ON public.quiz_attempts (topic_id, score_points DESC, time_taken_seconds ASC);

-- 3.10 Quiz Answers (Per-question audit trail)
CREATE TABLE IF NOT EXISTS public.quiz_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES public.quiz_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.quiz_questions(id) ON DELETE CASCADE,
  selected_option_index INT,
  is_correct BOOLEAN NOT NULL,
  time_spent_seconds INT NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_quiz_answers_attempt ON public.quiz_answers (attempt_id);

-- 3.11 Topic Leaderboard (One best valid row per student per topic)
CREATE TABLE IF NOT EXISTS public.topic_leaderboard (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id INT NOT NULL REFERENCES public.topics(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  best_score_points INT NOT NULL DEFAULT 0,
  best_correct_answers INT NOT NULL DEFAULT 0,
  total_questions INT NOT NULL DEFAULT 15,
  best_accuracy_percent NUMERIC(5, 2) NOT NULL DEFAULT 0,
  best_time_seconds INT NOT NULL DEFAULT 9999,
  best_attempt_id UUID REFERENCES public.quiz_attempts(id) ON DELETE SET NULL,
  attempts_count INT NOT NULL DEFAULT 1,
  achieved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (topic_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_topic_lb_rank ON public.topic_leaderboard (topic_id, best_score_points DESC, best_time_seconds ASC, achieved_at ASC);

-- 3.12 Overall Leaderboard (Aggregated from best valid score of each of 11 topics)
CREATE TABLE IF NOT EXISTS public.overall_leaderboard (
  student_id UUID PRIMARY KEY REFERENCES public.students(id) ON DELETE CASCADE,
  total_points INT NOT NULL DEFAULT 0,
  topics_completed INT NOT NULL DEFAULT 0,
  average_accuracy NUMERIC(5, 2) NOT NULL DEFAULT 0,
  total_best_time_seconds INT NOT NULL DEFAULT 0,
  last_achieved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_overall_lb_rank ON public.overall_leaderboard (total_points DESC, topics_completed DESC, total_best_time_seconds ASC);

-- 3.13 Email Notification Logs (Leaderboard rank updates ONLY)
CREATE TABLE IF NOT EXISTS public.email_notification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL CHECK (event_type IN ('topic_rank_1', 'topic_top_3', 'topic_rank_climb', 'overall_top_3', 'overall_rank_1')),
  dedupe_key TEXT NOT NULL UNIQUE,
  recipient_email TEXT NOT NULL,
  student_id UUID REFERENCES public.students(id) ON DELETE SET NULL,
  student_name TEXT NOT NULL,
  student_email TEXT NOT NULL,
  topic_id INT REFERENCES public.topics(id) ON DELETE SET NULL,
  topic_name TEXT NOT NULL,
  previous_rank INT,
  new_rank INT NOT NULL,
  points_earned INT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('sent', 'failed', 'skipped')),
  provider_message_id TEXT,
  error_message TEXT,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_logs_sent_at ON public.email_notification_logs (sent_at DESC);

-- ==============================================================================
-- 4. RANKED LEADERBOARD VIEWS (Real-time DB calculations, zero dummy data)
-- ==============================================================================

CREATE OR REPLACE VIEW public.v_topic_leaderboard_ranked AS
SELECT
  ROW_NUMBER() OVER (
    PARTITION BY tl.topic_id
    ORDER BY tl.best_score_points DESC, tl.best_time_seconds ASC, tl.achieved_at ASC
  )::INT AS rank,
  tl.topic_id,
  t.slug AS topic_slug,
  t.name AS topic_name,
  tl.student_id,
  s.full_name AS student_name,
  s.school_name,
  s.avatar_color,
  tl.best_score_points,
  tl.best_correct_answers,
  tl.total_questions,
  tl.best_accuracy_percent,
  tl.best_time_seconds,
  tl.attempts_count,
  tl.achieved_at
FROM public.topic_leaderboard tl
JOIN public.students s ON s.id = tl.student_id AND s.is_active = TRUE
JOIN public.topics t ON t.id = tl.topic_id;

CREATE OR REPLACE VIEW public.v_overall_leaderboard_ranked AS
SELECT
  ROW_NUMBER() OVER (
    ORDER BY ol.total_points DESC, ol.topics_completed DESC, ol.total_best_time_seconds ASC, ol.last_achieved_at ASC
  )::INT AS rank,
  ol.student_id,
  s.full_name AS student_name,
  s.school_name,
  s.student_class,
  s.avatar_color,
  ol.total_points,
  ol.topics_completed,
  ol.average_accuracy,
  ol.total_best_time_seconds,
  ol.last_achieved_at
FROM public.overall_leaderboard ol
JOIN public.students s ON s.id = ol.student_id AND s.is_active = TRUE
WHERE ol.topics_completed > 0;

-- ==============================================================================
-- 5. ATOMIC SERVER-SIDE RECALCULATION & SCORING RPC
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.recompute_overall_leaderboard_for_student(p_student_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total_points INT;
  v_topics_completed INT;
  v_avg_accuracy NUMERIC(5, 2);
  v_total_time INT;
  v_last_achieved TIMESTAMPTZ;
BEGIN
  SELECT
    COALESCE(SUM(best_score_points), 0)::INT,
    COUNT(*)::INT,
    COALESCE(ROUND(AVG(best_accuracy_percent), 2), 0),
    COALESCE(SUM(best_time_seconds), 0)::INT,
    COALESCE(MAX(achieved_at), NOW())
  INTO v_total_points, v_topics_completed, v_avg_accuracy, v_total_time, v_last_achieved
  FROM public.topic_leaderboard
  WHERE student_id = p_student_id;

  INSERT INTO public.overall_leaderboard (
    student_id, total_points, topics_completed, average_accuracy, total_best_time_seconds, last_achieved_at, updated_at
  )
  VALUES (
    p_student_id, v_total_points, v_topics_completed, v_avg_accuracy, v_total_time, v_last_achieved, NOW()
  )
  ON CONFLICT (student_id) DO UPDATE SET
    total_points = EXCLUDED.total_points,
    topics_completed = EXCLUDED.topics_completed,
    average_accuracy = EXCLUDED.average_accuracy,
    total_best_time_seconds = EXCLUDED.total_best_time_seconds,
    last_achieved_at = EXCLUDED.last_achieved_at,
    updated_at = NOW();
END;
$$;

-- Server-only atomic quiz submission RPC (invoked by Vercel API using service_role)
CREATE OR REPLACE FUNCTION public.record_verified_quiz_attempt(
  p_student_id UUID,
  p_topic_id INT,
  p_answers JSONB,          -- [{ question_id, selected_option_index, time_spent_seconds }]
  p_time_taken_seconds INT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_student RECORD;
  v_topic RECORD;
  v_prev_topic_rank INT;
  v_new_topic_rank INT;
  v_prev_overall_rank INT;
  v_new_overall_rank INT;
  v_existing_lb RECORD;
  v_total_questions INT := 0;
  v_correct_answers INT := 0;
  v_wrong_answers INT := 0;
  v_score_points INT := 0;
  v_accuracy NUMERIC(5, 2) := 0;
  v_attempt_id UUID;
  v_is_best BOOLEAN := FALSE;
  v_time_clamped INT;
  v_question RECORD;
  v_ans JSONB;
  v_selected INT;
  v_is_correct BOOLEAN;
  v_time_spent INT;
  v_review JSONB := '[]'::jsonb;
  v_overall_points INT := 0;
  v_overall_topics INT := 0;
BEGIN
  SELECT * INTO v_student FROM public.students WHERE id = p_student_id AND is_active = TRUE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Student account not found or inactive';
  END IF;

  SELECT * INTO v_topic FROM public.topics WHERE id = p_topic_id AND is_active = TRUE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Topic not found or inactive';
  END IF;

  -- Verify Learn & Practice completion (prevents skipping stages)
  IF NOT EXISTS (
    SELECT 1 FROM public.topic_progress
    WHERE student_id = p_student_id
      AND topic_id = p_topic_id
      AND learn_completed = TRUE
      AND practice_completed = TRUE
  ) THEN
    RAISE EXCEPTION 'Please complete Learn and Practice stages before taking the Final Quiz';
  END IF;

  -- Capture previous ranks before updating
  SELECT rank INTO v_prev_topic_rank
  FROM public.v_topic_leaderboard_ranked
  WHERE topic_id = p_topic_id AND student_id = p_student_id;

  SELECT rank INTO v_prev_overall_rank
  FROM public.v_overall_leaderboard_ranked
  WHERE student_id = p_student_id;

  v_time_clamped := GREATEST(5, LEAST(COALESCE(p_time_taken_seconds, 60), 3600));

  -- Grade strictly against active DB quiz_questions
  FOR v_question IN
    SELECT * FROM public.quiz_questions
    WHERE topic_id = p_topic_id AND is_active = TRUE
    ORDER BY order_index ASC
  LOOP
    v_total_questions := v_total_questions + 1;
    v_selected := NULL;
    v_time_spent := 0;

    SELECT elem INTO v_ans
    FROM jsonb_array_elements(COALESCE(p_answers, '[]'::jsonb)) AS elem
    WHERE elem ->> 'question_id' = v_question.id::TEXT
    LIMIT 1;

    IF v_ans IS NOT NULL AND (v_ans ->> 'selected_option_index') IS NOT NULL THEN
      v_selected := (v_ans ->> 'selected_option_index')::INT;
      v_time_spent := GREATEST(0, LEAST(COALESCE((v_ans ->> 'time_spent_seconds')::INT, 0), 180));
    END IF;

    v_is_correct := (v_selected IS NOT NULL AND v_selected = v_question.correct_option_index);

    IF v_is_correct THEN
      v_correct_answers := v_correct_answers + 1;
    ELSE
      v_wrong_answers := v_wrong_answers + 1;
    END IF;

    v_review := v_review || jsonb_build_object(
      'question_id', v_question.id,
      'prompt', v_question.prompt,
      'options', v_question.options,
      'selected_option_index', v_selected,
      'correct_option_index', v_question.correct_option_index,
      'is_correct', v_is_correct,
      'explanation', v_question.explanation,
      'time_spent_seconds', v_time_spent
    );
  END LOOP;

  IF v_total_questions = 0 THEN
    RAISE EXCEPTION 'No active quiz questions found for this topic';
  END IF;

  v_score_points := v_correct_answers * 10;
  v_accuracy := ROUND((v_correct_answers::NUMERIC / v_total_questions::NUMERIC) * 100, 2);

  -- Check if this attempt beats student's previous best score (or ties with faster time)
  SELECT * INTO v_existing_lb
  FROM public.topic_leaderboard
  WHERE topic_id = p_topic_id AND student_id = p_student_id;

  IF NOT FOUND THEN
    v_is_best := TRUE;
  ELSIF v_score_points > v_existing_lb.best_score_points THEN
    v_is_best := TRUE;
  ELSIF v_score_points = v_existing_lb.best_score_points AND v_time_clamped < v_existing_lb.best_time_seconds THEN
    v_is_best := TRUE;
  ELSE
    v_is_best := FALSE;
  END IF;

  -- Insert quiz_attempt
  INSERT INTO public.quiz_attempts (
    student_id, topic_id, total_questions, correct_answers, wrong_answers,
    accuracy_percent, score_points, time_taken_seconds, is_best_score
  )
  VALUES (
    p_student_id, p_topic_id, v_total_questions, v_correct_answers, v_wrong_answers,
    v_accuracy, v_score_points, v_time_clamped, v_is_best
  )
  RETURNING id INTO v_attempt_id;

  -- Insert quiz_answers
  INSERT INTO public.quiz_answers (attempt_id, question_id, selected_option_index, is_correct, time_spent_seconds)
  SELECT
    v_attempt_id,
    (item ->> 'question_id')::UUID,
    NULLIF(item ->> 'selected_option_index', '')::INT,
    (item ->> 'is_correct')::BOOLEAN,
    COALESCE((item ->> 'time_spent_seconds')::INT, 0)
  FROM jsonb_array_elements(v_review) AS item;

  -- Update topic_leaderboard (never allows score regression or duplicate stacking)
  IF v_existing_lb.id IS NULL THEN
    INSERT INTO public.topic_leaderboard (
      topic_id, student_id, best_score_points, best_correct_answers, total_questions,
      best_accuracy_percent, best_time_seconds, best_attempt_id, attempts_count, achieved_at
    )
    VALUES (
      p_topic_id, p_student_id, v_score_points, v_correct_answers, v_total_questions,
      v_accuracy, v_time_clamped, v_attempt_id, 1, NOW()
    );
  ELSIF v_is_best THEN
    UPDATE public.topic_leaderboard
    SET
      best_score_points = v_score_points,
      best_correct_answers = v_correct_answers,
      total_questions = v_total_questions,
      best_accuracy_percent = v_accuracy,
      best_time_seconds = v_time_clamped,
      best_attempt_id = v_attempt_id,
      attempts_count = attempts_count + 1,
      achieved_at = NOW(),
      updated_at = NOW()
    WHERE id = v_existing_lb.id;
  ELSE
    UPDATE public.topic_leaderboard
    SET attempts_count = attempts_count + 1, updated_at = NOW()
    WHERE id = v_existing_lb.id;
  END IF;

  -- Recompute overall leaderboard for student
  PERFORM public.recompute_overall_leaderboard_for_student(p_student_id);

  -- Capture new ranks
  SELECT rank INTO v_new_topic_rank
  FROM public.v_topic_leaderboard_ranked
  WHERE topic_id = p_topic_id AND student_id = p_student_id;

  SELECT rank, total_points, topics_completed
  INTO v_new_overall_rank, v_overall_points, v_overall_topics
  FROM public.v_overall_leaderboard_ranked
  WHERE student_id = p_student_id;

  RETURN jsonb_build_object(
    'attempt_id', v_attempt_id,
    'student_id', p_student_id,
    'student_name', v_student.full_name,
    'student_email', v_student.email,
    'topic_id', p_topic_id,
    'topic_name', v_topic.name,
    'topic_slug', v_topic.slug,
    'total_questions', v_total_questions,
    'correct_answers', v_correct_answers,
    'wrong_answers', v_wrong_answers,
    'accuracy_percent', v_accuracy,
    'score_points', v_score_points,
    'best_score_points', CASE WHEN v_is_best THEN v_score_points ELSE v_existing_lb.best_score_points END,
    'is_new_best', v_is_best,
    'time_taken_seconds', v_time_clamped,
    'previous_topic_rank', v_prev_topic_rank,
    'new_topic_rank', v_new_topic_rank,
    'previous_overall_rank', v_prev_overall_rank,
    'new_overall_rank', v_new_overall_rank,
    'overall_points', COALESCE(v_overall_points, 0),
    'overall_topics_completed', COALESCE(v_overall_topics, 0),
    'review', v_review,
    'completed_at', NOW()
  );
END;
$$;

-- Restrict RPC so only service_role (backend API) can invoke it
REVOKE ALL ON FUNCTION public.record_verified_quiz_attempt(UUID, INT, JSONB, INT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_verified_quiz_attempt(UUID, INT, JSONB, INT) TO service_role;

-- ==============================================================================
-- 6. ROW LEVEL SECURITY (RLS)
-- ==============================================================================

ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topic_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spin_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topic_leaderboard ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.overall_leaderboard ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_notification_logs ENABLE ROW LEVEL SECURITY;

-- students: owner reads/updates own profile; admin reads/manages all
CREATE POLICY "students_select_own_or_admin" ON public.students
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "students_insert_own" ON public.students
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "students_update_own_or_admin" ON public.students
  FOR UPDATE USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

CREATE POLICY "students_delete_admin" ON public.students
  FOR DELETE USING (public.is_admin());

-- admin_users: only admins can read their own role / table
CREATE POLICY "admin_users_select_self_or_admin" ON public.admin_users
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- topics: authenticated users can read active topics; admins manage all
CREATE POLICY "topics_select_all" ON public.topics
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "topics_admin_all" ON public.topics
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- learning_materials: readable by authenticated users; admin manages all
CREATE POLICY "learning_select_auth" ON public.learning_materials
  FOR SELECT USING (auth.role() = 'authenticated' OR public.is_admin());

CREATE POLICY "learning_admin_all" ON public.learning_materials
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- practice_questions: readable by authenticated users; admin manages all
CREATE POLICY "practice_select_auth" ON public.practice_questions
  FOR SELECT USING ((auth.role() = 'authenticated' AND is_active = TRUE) OR public.is_admin());

CREATE POLICY "practice_admin_all" ON public.practice_questions
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- quiz_questions: ONLY admin reads full table directly (hides correct_option_index!)
-- Students fetch questions via public_quiz_questions view or /api/quiz-questions.
CREATE POLICY "quiz_questions_admin_all" ON public.quiz_questions
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

GRANT SELECT ON public.public_quiz_questions TO authenticated;

-- topic_progress: student owns their progress; admin reads all
CREATE POLICY "progress_select_own_or_admin" ON public.topic_progress
  FOR SELECT USING (auth.uid() = student_id OR public.is_admin());

CREATE POLICY "progress_insert_own" ON public.topic_progress
  FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "progress_update_own" ON public.topic_progress
  FOR UPDATE USING (auth.uid() = student_id) WITH CHECK (auth.uid() = student_id);

-- spin_history: student owns their spins; admin reads all
CREATE POLICY "spins_select_own_or_admin" ON public.spin_history
  FOR SELECT USING (auth.uid() = student_id OR public.is_admin());

CREATE POLICY "spins_insert_own" ON public.spin_history
  FOR INSERT WITH CHECK (auth.uid() = student_id);

-- quiz_attempts: student reads own attempts; admin reads all (writes ONLY via service_role RPC!)
CREATE POLICY "attempts_select_own_or_admin" ON public.quiz_attempts
  FOR SELECT USING (auth.uid() = student_id OR public.is_admin());

-- quiz_answers: student reads own answers; admin reads all
CREATE POLICY "answers_select_own_or_admin" ON public.quiz_answers
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.quiz_attempts qa
      WHERE qa.id = attempt_id AND (qa.student_id = auth.uid() OR public.is_admin())
    )
  );

-- leaderboards: authenticated users read ranked leaderboards (writes ONLY via service_role RPC!)
CREATE POLICY "topic_lb_select_auth" ON public.topic_leaderboard
  FOR SELECT USING (auth.role() = 'authenticated' OR public.is_admin());

CREATE POLICY "overall_lb_select_auth" ON public.overall_leaderboard
  FOR SELECT USING (auth.role() = 'authenticated' OR public.is_admin());

GRANT SELECT ON public.v_topic_leaderboard_ranked TO authenticated;
GRANT SELECT ON public.v_overall_leaderboard_ranked TO authenticated;

-- email_notification_logs: ONLY admins read logs
CREATE POLICY "email_logs_admin_select" ON public.email_notification_logs
  FOR SELECT USING (public.is_admin());
