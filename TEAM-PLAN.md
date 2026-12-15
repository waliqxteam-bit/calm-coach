# Team plan: Calm Coach, Dec 16 to Jan 1

## Launch scope (Version 1 beta, public web link on Jan 1)
IN:
- Real sign-in (Google or email), profile, safety check, saved in Supabase
- Weekly plan for 3, 4 or 5 days from goal, level, equipment, conditions
- Video-call coach: simple avatar, voice, shrinking tile, selfie camera
- Rep counting and form feedback for 8 trainer-reviewed exercises
- Result summary saved after each workout
- Simple diet chart by goal and food preference (rule-based)
- Privacy policy, consent, "not medical advice", 18+ only, "I feel pain" stop
- Free beta, first 50 to 100 users

OUT (Version 1.1, January):
- Body photo scan. Do a "movement check" instead (overhead reach, squat) scored from pose points. Do not score looks or body fat: it is inaccurate, can hurt people's self-image, and raises privacy and legal risk.
- Meal chat and WhatsApp
- Payments (Razorpay)
- 3D avatar upgrade, more than 8 exercises
- Play Store and App Store (store review takes days; send after the web beta works)

## Two engineers, two lanes, from day 1 (not one after the other)
Phases 1-5 then 6-10 one after another would waste 8 days. Work side by side.
- Part A: Accounts and Plan (sign-in, profile, safety, database, plan engine, diet, saving results, hosting)
- Part B: Coach and Camera (camera, pose, rep and form engine, exercises, video-call screen, avatar, voice)
They connect only through CONTRACT.md. One project, one GitHub folder, separate files.

## Daily rules
1. Each engineer works with Claude using SKILL.md, CONTRACT.md and PROGRESS.md.
2. End of day: update PROGRESS.md (built, tested, broken, next) and push to GitHub.
3. Ajsal checks the live link each evening for 10 minutes and replies pass or fail.
4. Nothing counts as done until it works on a real phone.
5. No new features after Dec 30.

## Schedule
| Date | Part A | Part B | Check (pass = continue) |
|---|---|---|---|
| Dec 16-17 | GitHub, Supabase, Netlify set up; run schema.sql; real sign-in works | Phone test: 10 squats counted, FPS, heat | Sign-in on a phone; squat test result written down |
| Dec 18-21 | Plan engine: 3/4/5-day weeks, safety and equipment filters, session data per CONTRACT | Scored exercises up to 8; Ajsal reviews thresholds | Dec 21: a test profile gets a sensible week; 8 exercises counted on 2 people |
| Dec 22-24 | Diet chart, today screen, save results | Coach reads session, returns result; ring sound, placement and light check | Dec 24: sign up, get plan, do call, result saved (end to end) |
| Dec 25-27 | Fix bugs, profile edit, delete my data | Fix form bugs from testers, simple avatar polish | Dec 27: 5 real testers finish a session |
| Dec 28-29 | Privacy policy, consent, terms, onboarding polish | Voice lines, pain-stop, error messages | Both read all safety wording |
| Dec 30 | Freeze. Test only. | Freeze. Test only. | Full run on 3 different phones |
| Dec 31 | Publish link; backup copy | Standby for bugs | Link opens on a new phone |
| Jan 1 | Announce beta | | |

Fallback: if Dec 24 end-to-end fails, cut the diet chart and exercises to 5; keep sign-in, plan, call and result.

## Viewing the work
Unzip the folder, go to app.netlify.com/drop, drag the folder in, open the link on your phone in Chrome. Re-drop after each change. Better from Dec 17: connect GitHub to Netlify so every push updates the link by itself.

## Kickoff prompt: Part A
Use the ai-pose-training-app skill. Read SKILL.md, CONTRACT.md and PROGRESS.md. You are Part A (Accounts and Plan). Own only the Part A files. Today: set up Supabase, run schema.sql, make real sign-in and profile saving work, then build the plan engine that outputs `session` as in CONTRACT.md. Give test steps and update PROGRESS.md.

## Kickoff prompt: Part B
Use the ai-pose-training-app skill. Read SKILL.md, CONTRACT.md and PROGRESS.md. You are Part B (Coach and Camera). Own only the Part B files. Today: make the phone test for squats pass, then grow scored exercises to 8, and make coach.html read a `session` and return a `result` as in CONTRACT.md. Give test steps and update PROGRESS.md.
