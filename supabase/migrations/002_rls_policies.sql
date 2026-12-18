-- 002_rls_policies.sql
-- Row Level Security policies for all user-owned tables

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;

-- Profiles: read and update only own profile
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
    FOR UPDATE USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Projects: full CRUD on own rows
DROP POLICY IF EXISTS "projects_select_own" ON public.projects;
CREATE POLICY "projects_select_own" ON public.projects
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "projects_insert_own" ON public.projects;
CREATE POLICY "projects_insert_own" ON public.projects
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "projects_update_own" ON public.projects;
CREATE POLICY "projects_update_own" ON public.projects
    FOR UPDATE USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "projects_delete_own" ON public.projects;
CREATE POLICY "projects_delete_own" ON public.projects
    FOR DELETE USING (auth.uid() = user_id);

-- Documents: full CRUD on own rows
DROP POLICY IF EXISTS "documents_select_own" ON public.documents;
CREATE POLICY "documents_select_own" ON public.documents
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "documents_insert_own" ON public.documents;
CREATE POLICY "documents_insert_own" ON public.documents
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "documents_update_own" ON public.documents;
CREATE POLICY "documents_update_own" ON public.documents
    FOR UPDATE USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "documents_delete_own" ON public.documents;
CREATE POLICY "documents_delete_own" ON public.documents
    FOR DELETE USING (auth.uid() = user_id);

-- Generations: full CRUD on own rows
DROP POLICY IF EXISTS "generations_select_own" ON public.generations;
CREATE POLICY "generations_select_own" ON public.generations
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "generations_insert_own" ON public.generations;
CREATE POLICY "generations_insert_own" ON public.generations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "generations_update_own" ON public.generations;
CREATE POLICY "generations_update_own" ON public.generations
    FOR UPDATE USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "generations_delete_own" ON public.generations;
CREATE POLICY "generations_delete_own" ON public.generations
    FOR DELETE USING (auth.uid() = user_id);

-- Uploads: full CRUD on own rows
DROP POLICY IF EXISTS "uploads_select_own" ON public.uploads;
CREATE POLICY "uploads_select_own" ON public.uploads
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "uploads_insert_own" ON public.uploads;
CREATE POLICY "uploads_insert_own" ON public.uploads
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "uploads_update_own" ON public.uploads;
CREATE POLICY "uploads_update_own" ON public.uploads
    FOR UPDATE USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "uploads_delete_own" ON public.uploads;
CREATE POLICY "uploads_delete_own" ON public.uploads
    FOR DELETE USING (auth.uid() = user_id);

-- Templates: read system templates (is_default = TRUE) or own templates; manage only own templates
DROP POLICY IF EXISTS "templates_select_system_or_own" ON public.templates;
CREATE POLICY "templates_select_system_or_own" ON public.templates
    FOR SELECT USING (is_default = TRUE OR auth.uid() = user_id);

DROP POLICY IF EXISTS "templates_insert_own" ON public.templates;
CREATE POLICY "templates_insert_own" ON public.templates
    FOR INSERT WITH CHECK (auth.uid() = user_id AND is_default = FALSE);

DROP POLICY IF EXISTS "templates_update_own" ON public.templates;
CREATE POLICY "templates_update_own" ON public.templates
    FOR UPDATE USING (auth.uid() = user_id AND is_default = FALSE)
    WITH CHECK (auth.uid() = user_id AND is_default = FALSE);

DROP POLICY IF EXISTS "templates_delete_own" ON public.templates;
CREATE POLICY "templates_delete_own" ON public.templates
    FOR DELETE USING (auth.uid() = user_id AND is_default = FALSE);
