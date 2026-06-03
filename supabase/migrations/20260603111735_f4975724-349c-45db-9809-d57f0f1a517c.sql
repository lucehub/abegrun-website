CREATE TABLE public.runner_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  runner_id uuid NOT NULL REFERENCES public.runners(id) ON DELETE CASCADE,
  document_type text NOT NULL,
  file_path text NOT NULL,
  file_name text NOT NULL,
  content_type text NOT NULL,
  file_size integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  notes text,
  uploaded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.runner_documents TO authenticated;
GRANT ALL ON public.runner_documents TO service_role;

ALTER TABLE public.runner_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view runner documents"
ON public.runner_documents
FOR SELECT
TO authenticated
USING (private.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can add runner documents"
ON public.runner_documents
FOR INSERT
TO authenticated
WITH CHECK (private.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update runner documents"
ON public.runner_documents
FOR UPDATE
TO authenticated
USING (private.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (private.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete runner documents"
ON public.runner_documents
FOR DELETE
TO authenticated
USING (private.has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX runner_documents_runner_id_idx ON public.runner_documents (runner_id);

CREATE TRIGGER set_runner_documents_updated_at
BEFORE UPDATE ON public.runner_documents
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE POLICY "Admins can view runner document files"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'runner-documents' AND private.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can upload runner document files"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'runner-documents' AND private.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update runner document files"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'runner-documents' AND private.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (bucket_id = 'runner-documents' AND private.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete runner document files"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'runner-documents' AND private.has_role(auth.uid(), 'admin'::app_role));