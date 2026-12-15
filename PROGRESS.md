# Progress (phases 1 to 5 merged)
Nothing here is phone-verified yet. Every "Done when" test still needs a real phone.

| Phase | State | Notes |
|---|---|---|
| 1 Proof test | Built | phase1/ standalone page, own fixed-depth counter. Not run on a device. |
| 2 Sign-up, onboarding, safety | Built | Works in demo mode (no Supabase) and with Supabase. SQL never run. |
| 3 Library | Partial | 30 draft exercises in exercises.js, viewable at library.html. No animations, no trainer review, so none reach users. |
| 4 Form scoring | Partial | Shared engine + calibration; squat, glute bridge, biceps curl only. Thresholds need a trainer. |
| 5 Video call | Built | coach.html now requires sign-in, saved profile and a cleared safety screen. Stick-figure coach and phone voice stand in for the avatar. |

Fixed while merging: coach.html trusted a tick-box instead of the Phase 2 safety lock; onboarding equipment names did not match library tags (normalizeEquipment added); demo mode added so the app runs without Supabase; coach tile drag now holds on fast moves.
Known limits: session is fixed to 3 exercises (plan engine is Phase 6); body-part safety flags (knee, shoulder...) are not asked yet, any "Yes" blocks everything until a doctor clears it; speech recognition needs Chrome and internet; MediaPipe loads from a CDN.
Tests: `node tests/engine.test.mjs`, `engine2.test.mjs`, `app.test.mjs` (simulated data only).

## Test on a phone
1. Host the folder over HTTPS (app.netlify.com/drop). Open the link.
2. Demo mode: sign in with any email, answer all "No", save. Tap Start workout call.
3. Answer the call, stand side on 2-3 m away. Do 10 squats, 10 glute bridges, 10 curls. Check counts, cues, "I feel pain" stops, step out of frame pauses.
4. Sign out, answer one "Yes" on a fresh profile (console: localDb.reset()): the call must stay locked.
5. Real database: run schema.sql in Supabase, fill config.js, set redirect URL, repeat steps 2-4 and see PROGRESS in HANDOFF below.
