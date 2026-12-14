-- Portfolio Studio: safe version history + publishing.
-- Run in Supabase SQL Editor after the existing portfolio_content table exists.

CREATE TABLE IF NOT EXISTS public.portfolio_content_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_content_id uuid,
  content jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES auth.users(id)
);

ALTER TABLE public.portfolio_content_history ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins read portfolio content history" ON public.portfolio_content_history;
CREATE POLICY "Admins read portfolio content history"
ON public.portfolio_content_history FOR SELECT TO authenticated
USING (public.is_portfolio_admin());
GRANT SELECT ON public.portfolio_content_history TO authenticated;

-- Replace publishing RPC: snapshot the current live version, then atomically publish the draft.
CREATE OR REPLACE FUNCTION public.publish_portfolio_content()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  draft_row public.portfolio_content%ROWTYPE;
BEGIN
  IF NOT public.is_portfolio_admin() THEN
    RAISE EXCEPTION 'Unauthorized: administrator access required';
  END IF;

  SELECT * INTO draft_row
  FROM public.portfolio_content
  WHERE status = 'draft'
  ORDER BY updated_at DESC
  LIMIT 1
  FOR UPDATE;

  IF draft_row.id IS NULL THEN
    RAISE EXCEPTION 'No saved draft found';
  END IF;

  INSERT INTO public.portfolio_content_history
    (source_content_id, content, created_by)
  SELECT id, content, auth.uid()
  FROM public.portfolio_content
  WHERE status = 'published';

  DELETE FROM public.portfolio_content WHERE status = 'published';

  UPDATE public.portfolio_content
  SET status = 'published', updated_at = now(), updated_by = auth.uid()
  WHERE id = draft_row.id;
END;
$$;

REVOKE ALL ON FUNCTION public.publish_portfolio_content() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.publish_portfolio_content() TO authenticated;
