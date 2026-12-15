// Demo mode (config.js still has YOUR-PROJECT): same calls the app makes to Supabase, kept in this browser only.
(() => {
  const K = 'cc_demo', get = () => JSON.parse(localStorage.getItem(K) || '{}'), put = d => localStorage.setItem(K, JSON.stringify(d));
  const sess = () => get().user ? { user: { id: 'demo' } } : null;
  const red = a => ['heart','bp','injury','pain','surgery','pregnancy'].some(k => a[k] !== false); // missing = red, as in schema.sql
  let cb = null;
  const login = async () => { const d = get(); d.user = 1; put(d); cb?.('SIGNED_IN', sess()); return { error: null }; };
  window.localDb = {
    auth: {
      getSession: async () => ({ data: { session: sess() } }),
      onAuthStateChange(f) { cb = f; setTimeout(() => f('INIT', sess()), 0); return { data: { subscription: { unsubscribe() {} } } }; },
      signInWithOtp: login, signInWithOAuth: login,
      async signOut() { const d = get(); delete d.user; put(d); cb?.('SIGNED_OUT', null); return {}; },
    },
    from: () => ({
      async insert(row) { const d = get(); (d.screens ||= []).push({ answers: row.answers, red_flag: red(row.answers), cleared_at: null }); put(d); return { error: null }; },
      async upsert(row) { const d = get(); d.profile = row; put(d); return { error: null }; },
      select: () => ({ maybeSingle: async () => ({ data: get().profile || null, error: null }) }),
    }),
    rpc: async () => { const s = get().screens || []; return { data: s.length > 0 && !s.some(x => x.red_flag && !x.cleared_at), error: null }; },
    reset() { localStorage.removeItem(K); location.reload(); },
  };
})();
