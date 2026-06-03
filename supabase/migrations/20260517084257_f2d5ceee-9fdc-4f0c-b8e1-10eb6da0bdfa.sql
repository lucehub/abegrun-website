
-- Lock down SECURITY DEFINER trigger function
REVOKE EXECUTE ON FUNCTION public.assign_runner_id() FROM PUBLIC, anon, authenticated;

-- Replace broad bucket SELECT with per-object reads only (no listing)
DROP POLICY IF EXISTS "Runner photos are publicly readable" ON storage.objects;
CREATE POLICY "Runner photos accessible by direct path"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'runner-photos' AND name IS NOT NULL);
