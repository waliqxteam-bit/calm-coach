---
name: ai-pose-training-app
description: Plan and build an AI personal training app with a video-call style workout screen. An avatar coach greets, demonstrates and answers doubts; the selfie camera plus on-device MediaPipe pose detection counts reps, scores form and shows fixes; plans are built from an exercise library for each person's body, goal, equipment and conditions; meals are tracked by chat. Use whenever the user mentions this fitness app, its phases, avatar, workouts, pose feedback, diet tracking, trial, payments or MVP.
---

# AI Pose Training App

## Goal
An app that works like a personal trainer: knows the person, plans the week, coaches live on a "video call", corrects form, tracks meals and follows up.

## How to work in this project
- One phase at a time, in order. One session = one feature that can be tested.
- Do not start the next phase until the current "Done when" test passes on a real phone.
- End every session with a HANDOFF note: built, files changed, tested, broken, next step. Save it in `PROGRESS.md`.
- Read `PROGRESS.md` before writing code. Do not rewrite working parts.

## Onboarding
1. Google or email sign-in.
2. Name, age, height, weight (BMI = kg / m²).
3. Safety screen (PAR-Q style: heart, BP, injuries, pain, surgery, pregnancy). Red flag = no workout until a doctor clears it.
4. Goal, experience level, days per week, minutes per session.
5. Home or gym. If home: tick equipment (none, dumbbells, bands, bench, pull-up bar, kettlebell, mat, other).
6. Food preference, allergies, usual meal times.
7. Language and coach voice.

## Video-call workout screen
1. "Incoming call" from the coach at workout time.
2. Coach full screen: greets by name, explains today's session.
3. Demo: coach performs the exercise with 2-3 key cues.
4. Camera check: full body visible, front or side placement, good light.
5. Selfie camera becomes full screen; coach shrinks to a draggable top or bottom tile.
6. Live: rep count, skeleton overlay, faulty joint turns red with an arrow, one short spoken cue at a time.
7. Doubts: tap-to-talk or text. Coach answers in voice.
8. Voice/button controls: pause, repeat demo, too hard, I feel pain (stops the set).
9. Summary: reps, form score, best and worst rep, fixes, next session.

## Pose engine
- MediaPipe Pose Landmarker: 33 landmarks, on-device, image and world coordinates. Web package `@mediapipe/tasks-vision`, pinned version. Lite model on phones. Run detection in a web worker.
- The LLM does not do live tracking. Rules on landmarks do.
- One config per exercise: camera view, joints, angle limits, rep states, tempo, faults, cue text, safety stops.
- Rep = state machine on smoothed joint angles.
- Per-person calibration: first 2-3 slow reps set that body's comfortable range, inside safe limits. Do not guess limits from body type alone.
- Low landmark visibility = pause and ask to adjust. Never score a bad frame.
- One phone camera cannot judge every fault. Mark what each exercise can and cannot check, and say so to the user.

## Exercise library
- Fields: id, name, category (bodyweight, dumbbell, gym machine, home equipment, warm-up, stretch, cardio, condition-friendly), muscles, level, equipment, animation, view, contraindications, easier and harder options, defaults, cues, scoring config, review status.
- Grow in batches: 30 (launch) → 100 → 300+. No fixed "all exercises" target.
- Only exercises marked `trainer_reviewed` reach users. Condition-friendly ones also need physio or clinician review.
- Source: own Blender work (one rig, one avatar, shared animations exported as compressed GLB). Check the licence of any outside asset.

## Plan engine
- Rules first. Filter by safety, equipment, level; then balance muscle groups and goal across the week.
- Progress or ease off from form score, completed reps and "too hard" reports.
- Vary sessions, keep main lifts long enough to progress.
- An LLM may only pick ids from the filtered library; validate every id.

## Coach avatar and voice
- One 3D avatar in Three.js with idle, talk, demo and praise animations.
- Common lines: pre-written and pre-recorded (fast, cheap, safe).
- Open doubts: speech-to-text → Claude API through a backend → text-to-speech. Expect a few seconds' delay.
- Mute the mic while the coach speaks, to stop echo.
- Say clearly that the coach is AI, not a live human.

## Diet and meal tracking
- In-app chat first. User types, speaks or sends a photo; the app confirms food and portion before logging.
- Indian and regional foods first; use a checked food composition source. Label calories as estimates.
- Diet chart from goal, preference and allergies. No therapeutic diets for medical conditions: refer to a dietitian.
- WhatsApp later: official Business Platform only, opt-in, limited to coaching for our own users, with a route to a human. Meta bars general-purpose AI assistants in India, so re-check its terms before building.

## Suggested extras
- Theme: "Calm Coach": dark charcoal, one lime accent, red only for form faults, large text readable from 2 metres.
- Tamil and English voice.
- Daily readiness check (sleep, soreness, pain).
- Streaks and weekly report that reward consistency, not weight lost.
- Ghost outline of the correct position over the camera.
- Human coach dashboard: review flagged users, edit plans.
- Saved offline demos for weak internet.

## Safety and legal
- Fitness and wellness only; no diagnosis or treatment claims.
- Video stays on the device. Say what text, scores and meal photos are sent to servers.
- India DPDP: clear consent, data deletion. Start as 18+ only.
- No aggressive calorie cuts; no weight-loss push for underweight users.

## Stack
React (CDN), Three.js, MediaPipe, Supabase (auth, database, edge functions), Claude API (server side only), Razorpay, static hosting. Native wrapper at the end (Capacitor).

## Delivery format: index.html first, app at the end
- Build as plain HTML and JavaScript with no build step.
- Solo or demo: one `index.html` is fine (opens by double-click on a laptop; on a phone host it over HTTPS, e.g. Netlify Drop, because the camera needs HTTPS).
- Two or more engineers: use a folder with separate files and one GitHub repo, split by the lanes in TEAM-PLAN.md. They connect only through CONTRACT.md.
- Split a single file into a folder when it passes ~2,500 lines, GLB avatar files arrive, or two people edit at once.
- Secrets never go in the file: Claude API key, Razorpay secret, Supabase service key. They live in Supabase edge functions.
- Store version: wrap the finished web app with Capacitor (Android and iOS). Add real native features (push reminders, camera permissions) so Apple does not treat it as a thin website. Plan Play Store first.
- Advantages of single file: easy to see and change, easy to send, no tools to install, one file for Claude to read. Disadvantages: grows hard to edit, cannot hold 3D files, no offline without hosting, team edits clash, no server secrets, phone needs hosting.

## Team plan
See TEAM-PLAN.md (launch scope, two lanes, dates Dec 16 to Jan 1) and CONTRACT.md (the data handed between Part A and Part B). Body-photo scoring is not in Version 1: use a movement check.

## Status board (review of the team's phase 1-5 zip)
Rule: a phase is "done" only when its "Done when" test passes on a real phone. None has yet.

| Phase | Team says | Real state | Still missing |
|---|---|---|---|
| 1 Proof test | done | Built, never run on a phone | 10-squat test, FPS and heat result |
| 2 Onboarding | done | Built; works in demo mode; Supabase SQL never run | Run schema.sql, real sign-in test, edit profile, body-part safety flags (any "Yes" blocks everything) |
| 3 Library | done | PARTIAL: 30 draft entries, no animations, none trainer-reviewed | Animated GLB for each, trainer review, so none reach users yet |
| 4 Form scoring | done | PARTIAL: engine and calibration work in tests; 3 exercises (squat, glute bridge, curl) | 7 more exercises, trainer check of thresholds, real-body testing |
| 5 Video call | done | BUILT, phone test pending | See below |

### Phase 5 gaps
- Coach is a stick figure with phone voice, not the 3D avatar
- No front/side placement check and no lighting check
- No ring sound on the incoming call
- Session fixed at 3 exercises (plan engine is Phase 6); summary has no next-session line
- Voice commands need Chrome and internet; MediaPipe loads from a CDN (no offline)
- No rest-time skip button; no per-set "ready" confirmation
- Nothing saved yet: workout results are not stored (Phase 6/7)
- Fixed in the single-file build: full summary (best and weakest rep), Back button at the end

## Next order of work
1. Phone-test phases 1 and 5 and report: reps counted, lag, heat, voice.
2. Close the Phase 5 gaps above.
3. Finish phase 3 and 4 properly (animations, trainer review, 7 more scored exercises).
4. Then Phase 6.

## Phases
| # | Phase | Done when | Sessions (estimate) |
|---|---|---|---|
| 1 | Proof test: camera, pose, squat count, demo tile | 10 squats counted correctly on a real phone, no lag or overheating problem | 2-3 |
| 2 | Sign-up, onboarding, safety screen, database | New user is saved; red flag blocks workouts | 2-3 |
| 3 | Library format, first 30 exercises and animations | 30 exercises play correctly | 5-8 |
| 4 | Form scoring for first 10 exercises | Trainer agrees with the faults flagged | 5-7 |
| 5 | Video-call screen, avatar, set voice lines | Full workout runs hands-free | 3-4 |
| 6 | Plan engine and weekly schedule | Test profiles get safe, sensible weeks | 3 |
| 7 | Live doubts and post-workout coaching | Safe answers, ids validated, cost measured | 2-3 |
| 8 | Diet chart and meal chat | A week of meals logs correctly | 3-4 |
| 9 | Trial, Razorpay, privacy, reminders | Payment and data deletion work | 2-3 |
| 10 | Real-user test and launch | 15-20 testers finish 2 weeks; serious bugs fixed | 3+ |

Later: more exercises and scoring, WhatsApp, native apps, coach dashboard.
