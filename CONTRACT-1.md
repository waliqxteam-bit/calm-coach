# CONTRACT: how the two parts talk to each other
Owner: Ajsal. Nobody changes this file alone. If you need a change, message the other engineer and Ajsal first.

Part A (Accounts and Plan) and Part B (Coach and Camera) never read each other's code. They only pass these three pieces of data.

## 1. profile (A gives to B and to the plan)
{ "name": "Ravi", "age": 29, "heightCm": 172, "weightKg": 70, "bmi": 23.7,
  "goal": "Build strength", "level": "Beginner", "daysPerWeek": 4, "minutes": 40,
  "place": "Home", "equipment": ["dumbbells","mat"],
  "safetyCleared": true, "language": "English", "voice": "Female" }

## 2. session (A gives to B: "what to do today")
{ "date": "2026-12-24", "title": "Lower body",
  "exercises": [ { "id": "bodyweight_squat", "sets": 3, "reps": 10 },
                 { "id": "glute_bridge", "sets": 3, "reps": 12 } ] }
Rule: only exercise ids from exercises.js with reviewStatus "trainer_reviewed".

## 3. result (B gives back to A: "what happened")
{ "date": "2026-12-24", "completed": true, "stoppedForPain": false,
  "exercises": [ { "id": "bodyweight_squat", "reps": 10, "formScore": 84,
                   "bestRep": 4, "weakRep": 9, "faults": ["Chest up"] } ] }

## Where the data lives
Supabase tables: profiles, safety_screens (Part A), sessions, session_results (Part A creates, Part B writes results through one function `saveResult(result)`).
Until Supabase is ready, both use the demo database in local-db.js with the same shapes.

## Files each part owns
Part A: index.html (home), app.js, local-db.js, schema.sql, plan.js, diet.js, payments later.
Part B: coach.html, engine.js, scoring configs, avatar.js, voice.js, body-check later.
Shared (Part B edits, Part A reads): exercises.js.
