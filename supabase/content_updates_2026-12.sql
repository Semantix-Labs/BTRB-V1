-- BARB content updates (Dec 2026). Run once in Supabase Dashboard → SQL Editor
-- BEFORE deploying the matching website code. Safe to re-run.

-- Item 2: new application categories
alter table public.therapist_applications
  add column if not exists expired_ba boolean default false,            -- Previously Certified Behaviour Analyst
  add column if not exists expired_ba_file_name text,
  add column if not exists behaviour_analyst_file_name text;            -- Currently Certified Behaviour Analyst document

-- Item 3: applicant title (Mr., Mrs., Miss, Ms., Dr.), copied to the therapist on approval
alter table public.therapist_applications add column if not exists title text;
alter table public.therapists add column if not exists title text;

-- Item 4: supervising Behaviour Analyst for RBT-SL applicants, shown on their public profile
alter table public.therapist_applications
  add column if not exists supervisor_name text,
  add column if not exists supervisor_email text;
alter table public.therapists
  add column if not exists supervisor_name text,
  add column if not exists supervisor_email text;

-- Public directory view: adds title + supervisor details (items 3, 4) and
-- removes work_place_address (item 5: show city only — the view is readable by anyone).
-- Dropping a column needs drop + create, which also resets grants, so they are re-applied.
drop view if exists public.public_directory;
create view public.public_directory as
select
  id,
  full_name,
  profile_image_url,
  bio,
  registration_number,
  designation,
  work_place_name,
  city,
  status,
  title,
  supervisor_name,
  supervisor_email
from public.therapists
where directory_visible = true;
grant select on public.public_directory to anon, authenticated;

-- Proof of payment: where the applicant lives (sets the fee), and the admin's payment request.
-- payment_token holds a SHA-256 hash of the secret in the emailed upload link, never the link itself.
alter table public.therapist_applications
  add column if not exists current_residence text
    check (current_residence in ('sri_lanka', 'abroad')),              -- LKR 5,000 / LKR 10,000
  add column if not exists payment_token text,
  add column if not exists payment_requested_at timestamptz,
  add column if not exists payment_proof_file_name text,
  add column if not exists payment_proof_uploaded_at timestamptz;
