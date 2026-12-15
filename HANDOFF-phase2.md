# Handoff

## Phase 1: proof test
Built: camera, pose skeleton in a worker, squat counter, "Go lower" voice cue, demo tile, FPS.
Files: phase1/index.html, worker.js, squat.js
Tested: simulated knee angles and syntax only.
Open: real-phone test (10 squats counted, no lag or overheating). Result not reported.
Limits: fixed depth, side view, knee angle only.

## Phase 2: onboarding (built, NOT yet tested against Supabase)
Built: Google and email-link sign-in, 5-step onboarding, safety screen, red-flag lock, schema.sql with row-level security.
Files: app/ (index.html, app.js, config.js, schema.sql, manifest.json, sw.js, icon.svg)
Tested: JavaScript syntax only. SQL and UI have not been run.
Limits: no profile editing, no offline support, no delete-my-data (Phase 9). Doctor clearance is set by hand in Supabase (safety_screens.cleared_at).
Done when: a new user is saved; a red flag blocks workouts.

## Setup and test
1. Create a Supabase project. Run app/schema.sql in the SQL Editor.
2. Put the Project URL and anon key in app/config.js.
3. Host the app folder over HTTPS (e.g. app.netlify.com/drop).
4. Supabase > Authentication > URL Configuration: set Site URL and Redirect URL to that link.
5. For Google: enable the Google provider with an OAuth client from Google Cloud. Email link works without this.
6. User A answers all "No": rows appear in profiles and safety_screens, screen says cleared.
7. User B answers one "Yes": screen says locked. It stays locked after signing in again.
8. Enter age 17: the form must refuse it. User B must not be able to read User A's rows.

## Next
Run the Phase 1 and Phase 2 phone tests and report results. Then Phase 3a: exercise format and first 30 exercises.
