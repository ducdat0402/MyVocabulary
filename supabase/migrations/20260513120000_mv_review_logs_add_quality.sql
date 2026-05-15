-- SM-2 quality score 0..5 per review; required by MV local schema + sync (specs.ts → mv_review_logs.quality)
ALTER TABLE public.mv_review_logs
ADD COLUMN IF NOT EXISTS quality integer NOT NULL DEFAULT 3;

COMMENT ON COLUMN public.mv_review_logs.quality IS 'Recall quality 0..5 for SM-2 (app review_logs.quality)';
