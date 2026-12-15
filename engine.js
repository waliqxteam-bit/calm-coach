// Phase 4a: shared rep + scoring engine. Feed it MediaPipe *world* landmarks.
const SIDES = { left:{elbow:13,wrist:15,shoulder:11,hip:23,knee:25,ankle:27}, right:{elbow:14,wrist:16,shoulder:12,hip:24,knee:26,ankle:28} };
const sub = (a,b) => ({x:a.x-b.x, y:a.y-b.y, z:(a.z||0)-(b.z||0)});
const between = (u,v) => Math.acos(Math.max(-1, Math.min(1,
  (u.x*v.x+u.y*v.y+u.z*v.z) / (Math.hypot(u.x,u.y,u.z)*Math.hypot(v.x,v.y,v.z) || 1)))) * 180/Math.PI;
export const angle = (a,b,c) => between(sub(a,b), sub(c,b));
export const lean = (hip,shoulder) => between(sub(shoulder,hip), {x:0,y:-1,z:0});
const clamp = (v,[lo,hi]) => Math.max(lo, Math.min(hi, v));
const median = a => [...a].sort((x,y)=>x-y)[Math.floor(a.length/2)];

export const SQUAT = {
  id:'bodyweight_squat', joints:['hip','knee','ankle'], needs:['shoulder','hip','knee','ankle'],
  top:160, start:145, safe:[75,110], minRepMs:1200, shallowCue:'Go lower',
  faults:[{ id:'lean', joint:'hip', cue:'Chest up', test:p => lean(p.hip,p.shoulder) > 50 }],
  cannotCheck:['Knees caving in','Heels lifting','Lower back rounding'],
};

export const GLUTE_BRIDGE = {
  id:'glute_bridge', joints:['shoulder','hip','knee'], needs:['shoulder','hip','knee','ankle'],
  flip:300, top:165, start:155, shallowAt:154, safe:[122,140], minRepMs:1500, shallowCue:'Lift your hips higher',
  faults:[{ id:'feet', joint:'knee', cue:'Move your feet so your shins are upright',
    test:p => { const k = angle(p.hip,p.knee,p.ankle);
      return angle(p.shoulder,p.hip,p.knee) > 155 && (k < 60 || k > 120); } }],
  cannotCheck:['Lower back arching','Knees falling in or out','Glute squeeze'],
};

export const BICEPS_CURL = {
  id:'db_curl', joints:['shoulder','elbow','wrist'], needs:['shoulder','elbow','wrist','hip'],
  top:150, start:135, safe:[40,70], minRepMs:1500, shallowCue:'Curl higher',
  faults:[
    { id:'elbow', joint:'elbow', cue:'Keep your elbow by your side',
      test:p => between(sub(p.elbow,p.shoulder), {x:0,y:1,z:0}) > 35 },
    { id:'swing', joint:'hip', cue:'Do not swing your body', test:p => lean(p.hip,p.shoulder) > 20 },
  ],
  cannotCheck:['Wrist bending','Shoulder shrugging','Whether the weight suits you'],
};

export function createEngine(cfg, { calibrationReps = 3, minVisibility = 0.6 } = {}) {
  let angleS = null, lastT = 0, rep = null, target = cfg.safe[1];
  const depths = [], reps = [];
  return {
    reps,
    get target() { return target; },
    update(lm, t) {
      const vis = s => Math.min(...cfg.needs.map(n => lm?.[SIDES[s][n]]?.visibility ?? 0));
      const side = vis('left') >= vis('right') ? 'left' : 'right';
      if (vis(side) < minVisibility) {          // never score a bad frame
        rep = null; angleS = null;
        return { status:'adjust', count:reps.length, cue:'Show your whole body, side on' };
      }
      const p = Object.fromEntries(cfg.needs.map(n => [n, lm[SIDES[side][n]]]));
      const a = angle(...cfg.joints.map(n => p[n]));
      const raw = cfg.flip ? cfg.flip - a : a;   // flip: exercises where the angle opens on effort
      const k = angleS === null ? 1 : 1 - Math.exp(-(t - lastT) / 80);   // time-based smoothing
      angleS = angleS === null ? raw : angleS + k * (raw - angleS);
      lastT = t;
      let cue = null, red = null;
      if (!rep && angleS < cfg.start) rep = { t0:t, min:angleS, faults:{} };
      if (rep) {
        rep.min = Math.min(rep.min, angleS);
        for (const f of cfg.faults) if (f.test(p)) {
          rep.faults[f.id] = (rep.faults[f.id] || 0) + 1;
          if (rep.faults[f.id] >= 3) { cue = f.cue; red = f.joint; }     // 3+ frames, not a blip
        }
        if (angleS > cfg.top) {
          if (rep.min <= (depths.length < calibrationReps ? cfg.safe[1] : target + 8)) {
            if (depths.length < calibrationReps) {
              depths.push(rep.min);
              if (depths.length === calibrationReps) target = clamp(median(depths), cfg.safe);
            }
            const faults = Object.keys(rep.faults).filter(id => rep.faults[id] >= 3);
            const fast = t - rep.t0 < cfg.minRepMs;
            reps.push({ depth:Math.round(cfg.flip ? cfg.flip - rep.min : rep.min), faults, fast,
              score: Math.max(0, 100 - 20*faults.length - (fast ? 15 : 0)) });
            if (fast) cue = 'Slow down';
          } else if (rep.min < (cfg.shallowAt ?? cfg.start - 15)) cue = cfg.shallowCue;
          rep = null;
        }
      }
      return { status: depths.length < calibrationReps ? 'calibrating' : 'counting',
               count:reps.length, angle: cfg.flip ? cfg.flip - angleS : angleS, cue, red, side };
    },
  };
}
