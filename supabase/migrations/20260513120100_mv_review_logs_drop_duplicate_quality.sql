-- App sync maps local `review_logs.quality` → remote `mv_review_logs.quality_0_5`.
-- If a redundant `quality` column was added by mistake, remove it (PostgREST ignores it for push payload).
ALTER TABLE public.mv_review_logs DROP COLUMN IF EXISTS quality;
