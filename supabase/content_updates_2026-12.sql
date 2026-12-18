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

-- Expose the new columns in the public directory. New columns must go at the END of the view.
-- Column list matches the live view as of Dec 2026, plus title and supervisor details.
create or replace view public.public_directory as
select
  id,
  full_name,
  profile_image_url,
  bio,
  registration_number,
  designation,
  work_place_name,
  work_place_address,
  city,
  status,
  title,
  supervisor_name,
  supervisor_email
from public.therapists
where directory_visible = true;
