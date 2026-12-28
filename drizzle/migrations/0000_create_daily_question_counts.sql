CREATE TABLE public.daily_question_counts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  question_date date NOT NULL DEFAULT current_date,
  questions_done integer NOT NULL DEFAULT 0 CHECK (questions_done >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, question_date)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.daily_question_counts TO authenticated;
GRANT ALL ON public.daily_question_counts TO service_role;
ALTER TABLE public.daily_question_counts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students manage their own daily question counts" ON public.daily_question_counts
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);
CREATE TRIGGER update_daily_question_counts_updated_at
  BEFORE UPDATE ON public.daily_question_counts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();