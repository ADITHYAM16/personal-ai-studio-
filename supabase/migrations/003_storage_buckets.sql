-- 003_storage_buckets.sql
-- Private storage buckets and user-scoped storage policies

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'source-uploads',
    'source-uploads',
    FALSE,
    26214400, -- 25 MB
    ARRAY[
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain'
    ]
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'generated-documents',
    'generated-documents',
    FALSE,
    52428800, -- 50 MB
    ARRAY[
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ]
)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: path convention is <user_id>/<project_id>/<filename>
DROP POLICY IF EXISTS "source_uploads_select_own" ON storage.objects;
CREATE POLICY "source_uploads_select_own" ON storage.objects
    FOR SELECT TO authenticated
    USING (
        bucket_id = 'source-uploads'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "source_uploads_insert_own" ON storage.objects;
CREATE POLICY "source_uploads_insert_own" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (
        bucket_id = 'source-uploads'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "source_uploads_delete_own" ON storage.objects;
CREATE POLICY "source_uploads_delete_own" ON storage.objects
    FOR DELETE TO authenticated
    USING (
        bucket_id = 'source-uploads'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "generated_documents_select_own" ON storage.objects;
CREATE POLICY "generated_documents_select_own" ON storage.objects
    FOR SELECT TO authenticated
    USING (
        bucket_id = 'generated-documents'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "generated_documents_insert_own" ON storage.objects;
CREATE POLICY "generated_documents_insert_own" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (
        bucket_id = 'generated-documents'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "generated_documents_delete_own" ON storage.objects;
CREATE POLICY "generated_documents_delete_own" ON storage.objects
    FOR DELETE TO authenticated
    USING (
        bucket_id = 'generated-documents'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );
