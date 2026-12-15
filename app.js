const { createElement: h, useState, useEffect } = React;
const C = window.CONFIG;
const db = C.url.includes('YOUR-PROJECT') ? window.localDb : supabase.createClient(C.url, C.anonKey);
const SAFETY = {
  heart: 'Has a doctor said you have a heart condition, or do you get chest pain or fainting?',
  bp: 'Do you have high or low blood pressure?',
  injury: 'Do you have a current injury or joint problem?',
  pain: 'Do you have pain when you move or exercise?',
  surgery: 'Have you had surgery in the last 12 months?',
  pregnancy: 'Are you pregnant or recently gave birth?'
};
const EQUIPMENT = ['None','Dumbbells','Bands','Bench','Pull-up bar','Kettlebell','Mat','Other'];

const field = (label, name, props = {}) => h('label', { key: name }, label, h('input', { name, required: true, ...props }));
const select = (label, name, options) => h('label', { key: name }, label,
  h('select', { name, required: true, defaultValue: '' },
    h('option', { value: '', disabled: true }, 'Choose'), options.map(o => h('option', { key: o }, o))));

function SignIn({ setError }) {
  const [sent, setSent] = useState(false);
  const redirect = location.origin + location.pathname;
  const email = async e => {
    e.preventDefault();
    const { error } = await db.auth.signInWithOtp({ email: e.target.email.value, options: { emailRedirectTo: redirect } });
    error ? setError(error.message) : setSent(true);
  };
  return h('div', null, h('h1', null, 'Meet your AI coach'),
    h('button', { onClick: async () => {
      const { error } = await db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirect } });
      if (error) setError(error.message); } }, 'Sign in with Google'),
    sent ? h('p', null, 'Check your email for the sign-in link.')
      : h('form', { onSubmit: email }, field('Email', 'email', { type: 'email' }), h('button', null, 'Email me a link')));
}

// All steps stay mounted so answers survive Back and Next
function Onboarding({ done, setError }) {
  const [step, setStep] = useState(0);
  const [place, setPlace] = useState('');
  const [saving, setSaving] = useState(false);
  const steps = [
    ['About you', [field('Name', 'name', { maxLength: 60 }),
      field('Age (18 or older)', 'age', { type: 'number', min: 18, max: 100 }),
      field('Height in cm', 'height_cm', { type: 'number', min: 100, max: 250, step: 'any' }),
      field('Weight in kg', 'weight_kg', { type: 'number', min: 30, max: 300, step: 'any' })]],
    ['Safety check', Object.entries(SAFETY).map(([k, q]) => select(q, k, ['No', 'Yes']))],
    ['Your training', [
      select('Goal', 'goal', ['General fitness', 'Build strength', 'Build muscle', 'Lose fat', 'Mobility']),
      select('Experience', 'level', ['Beginner', 'Intermediate', 'Advanced']),
      field('Days per week', 'days_per_week', { type: 'number', min: 1, max: 7 }),
      field('Minutes per session', 'minutes', { type: 'number', min: 10, max: 120 })]],
    ['Where you train', [
      h('label', { key: 'place' }, 'Place', h('select', { name: 'place', required: true, value: place, onChange: e => setPlace(e.target.value) },
        h('option', { value: '', disabled: true }, 'Choose'), h('option', null, 'Home'), h('option', null, 'Gym'))),
      place === 'Home' && h('fieldset', { key: 'eq' }, h('legend', null, 'Equipment you have'),
        EQUIPMENT.map(x => h('label', { key: x, className: 'tick' }, h('input', { type: 'checkbox', name: 'equipment', value: x }), x)))]],
    ['Food and coach', [
      select('Food preference', 'food', ['Vegetarian', 'Eggetarian', 'Non-vegetarian', 'Vegan']),
      field('Allergies (optional)', 'allergies', { required: false }),
      field('Usual meal times', 'meal_times', { placeholder: '8am, 1pm, 8pm' }),
      select('Language', 'language', ['English', 'Tamil']),
      select('Coach voice', 'voice', ['Female', 'Male']),
      h('label', { key: 'consent', className: 'tick' }, h('input', { type: 'checkbox', required: true }),
        'I agree to my profile and health answers being stored to plan my training.')]]
  ];
  const submit = async e => {
    e.preventDefault();
    const form = e.target;
    const panel = form.querySelectorAll('section')[step];
    const bad = [...panel.querySelectorAll('input,select')].find(el => !el.checkValidity());
    if (bad) return bad.reportValidity();
    if (step < steps.length - 1) return setStep(step + 1);
    setSaving(true); setError('');
    const f = new FormData(form), p = Object.fromEntries(f), answers = {};
    for (const k in SAFETY) { answers[k] = p[k] === 'Yes'; delete p[k]; }
    p.equipment = p.place === 'Home' ? f.getAll('equipment') : [];
    // Safety first: if the profile save fails, the flag is already recorded
    let { error } = await db.from('safety_screens').insert({ answers });
    if (!error) ({ error } = await db.from('profiles').upsert(p));
    setSaving(false);
    error ? setError('Not saved: ' + error.message) : done();
  };
  return h('form', { onSubmit: submit, noValidate: true },
    h('p', null, `Step ${step + 1} of ${steps.length}`),
    steps.map(([title, fields], i) => h('section', { key: title, hidden: i !== step }, h('h1', null, title), fields)),
    h('button', { disabled: saving }, step < steps.length - 1 ? 'Next' : saving ? 'Saving' : 'Save profile'),
    step > 0 && h('button', { type: 'button', className: 'quiet', onClick: () => setStep(step - 1) }, 'Back'));
}

function App() {
  const [user, setUser] = useState(undefined);
  const [state, setState] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((_, s) => setUser(s?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const load = async () => {
    const profile = await db.from('profiles').select('name').maybeSingle();
    const ok = await db.rpc('can_workout');
    const failed = profile.error || ok.error;
    if (failed) return setError(failed.message);
    setState({ profile: profile.data, ok: ok.data });
  };
  useEffect(() => { setState(null); if (user) load(); }, [user?.id]);
  let view;
  if (user === undefined || (user && !state)) view = h('p', null, 'Loading');
  else if (!user) view = h(SignIn, { setError });
  else if (!state.profile) view = h(Onboarding, { done: load, setError });
  else view = h('div', null, h('h1', null, 'Hi ' + state.profile.name),
    state.ok ? h('div', null, h('p', null, 'You are cleared to train.'), h('a', { href: 'coach.html' }, h('button', null, 'Start workout call')), h('a', { href: 'library.html' }, h('button', { className: 'quiet' }, 'Exercise library')))
      : h('p', { className: 'bad' }, 'Workouts are locked. Please get a doctor’s clearance before exercising.'));
  return h('main', null, view, error && h('p', { className: 'bad', role: 'alert' }, error),
    user && h('button', { className: 'quiet', onClick: () => db.auth.signOut() }, 'Sign out'));
}
ReactDOM.createRoot(document.getElementById('root')).render(h(App));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
