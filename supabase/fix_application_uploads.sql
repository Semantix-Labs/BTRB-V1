-- Lets applicants upload documents from the application form, including from a browser that is logged in as an
-- admin (the older rules covered only logged-out visitors: "new row violates row-level security policy"). Run in Supabase Dashboard → SQL Editor. Safe to re-run.
-- Upload only: this gives the public no right to list, read, replace or delete files.

update storage.buckets set file_size_limit = 10485760 where id = 'application-documents'; -- 10 MB

-- Older rules that accept any file type in any folder; policies are OR'd, so they would override the one below
drop policy if exists "anon can upload documents" on storage.objects;
drop policy if exists "anon_can_upload_application_docs" on storage.objects;
drop policy if exists "Allow public to upload documents" on storage.objects;
create policy "Allow public to upload documents"
on storage.objects
for insert
to anon, authenticated -- authenticated: an admin testing the form while logged in
with check (
  bucket_id = 'application-documents'
  and split_part(name, '/', 1) in ('nic', 'certifications', 'education', 'work', 'cv', 'insurance', 'payment-proofs')
  and name ~* '\.(pdf|jpe?g|png|gif|webp|heic|heif)$'
);

-- Check: should return one row
select policyname, roles, cmd from pg_policies
where schemaname = 'storage' and tablename = 'objects' and policyname = 'Allow public to upload documents';
