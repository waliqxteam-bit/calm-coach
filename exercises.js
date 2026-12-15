// Phase 3a: exercise library. All entries are DRAFT until a trainer reviews them.
// Columns: id, name, category, muscles, level(1-3), equipment, view, contraindications,
//          easier, harder, sets, amount, unit, cues
const R = [
 ['march_in_place','March in place','warmup','legs,cardio',1,'','front','',null,null,1,40,'sec','Stand tall|Swing your arms'],
 ['arm_circles','Arm circles','warmup','shoulders',1,'','front','shoulder',null,null,1,30,'sec','Start small|Keep shoulders down'],
 ['hip_circles','Hip circles','warmup','hips',1,'','front','',null,null,1,30,'sec','Move slowly|Keep feet planted'],

 ['box_squat','Box squat','bodyweight','quads,glutes',1,'bench','side','knee',null,'bodyweight_squat',3,10,'reps','Sit back to the bench|Stand up tall'],
 ['bodyweight_squat','Bodyweight squat','bodyweight','quads,glutes',1,'','side','knee','box_squat','goblet_squat',3,12,'reps','Chest up|Knees follow toes|Heels down'],
 ['split_squat','Split squat','bodyweight','quads,glutes',2,'','side','knee','bodyweight_squat','reverse_lunge',3,8,'reps_each','Drop straight down|Front heel down'],
 ['reverse_lunge','Reverse lunge','bodyweight','quads,glutes',2,'','side','knee','split_squat','db_reverse_lunge',3,8,'reps_each','Step back softly|Stay upright'],
 ['glute_bridge','Glute bridge','bodyweight','glutes,hamstrings',1,'mat','side','pregnancy',null,null,3,12,'reps','Press through heels|Squeeze at the top'],
 ['wall_pushup','Wall push-up','bodyweight','chest,triceps',1,'','side','wrist,shoulder',null,'incline_pushup',3,12,'reps','Body in one line|Elbows slightly in'],
 ['incline_pushup','Incline push-up','bodyweight','chest,triceps',1,'bench','side','wrist,shoulder','wall_pushup','knee_pushup',3,10,'reps','Bench must not slide|Chest to the edge'],
 ['knee_pushup','Knee push-up','bodyweight','chest,triceps',2,'mat','side','wrist,shoulder,knee','incline_pushup','pushup',3,10,'reps','Hips forward|Lower with control'],
 ['pushup','Push-up','bodyweight','chest,triceps,core',2,'','side','wrist,shoulder,lower_back','knee_pushup',null,3,8,'reps','Brace your core|Do not let hips sag'],
 ['knee_plank','Knee plank','bodyweight','core',1,'mat','side','shoulder,knee,pregnancy,high_bp',null,'plank',3,20,'sec','Straight line to knees|Keep breathing'],
 ['plank','Plank','bodyweight','core',2,'mat','side','shoulder,lower_back,pregnancy,high_bp','knee_plank',null,3,30,'sec','Squeeze glutes|Keep breathing'],
 ['dead_bug','Dead bug','bodyweight','core',1,'mat','side','pregnancy',null,null,3,8,'reps_each','Low back on the floor|Move slowly'],
 ['bird_dog','Bird dog','bodyweight','core,back',1,'mat','side','wrist,knee',null,null,3,8,'reps_each','Keep hips level|Reach long'],

 ['goblet_squat','Goblet squat','dumbbell','quads,glutes',2,'dumbbells','side','knee,lower_back','bodyweight_squat',null,3,10,'reps','Hold close to chest|Chest up'],
 ['db_rdl','Dumbbell Romanian deadlift','dumbbell','hamstrings,glutes',2,'dumbbells','side','lower_back','glute_bridge',null,3,10,'reps','Hips back|Flat back|Weights close'],
 ['db_floor_press','Dumbbell floor press','dumbbell','chest,triceps',1,'dumbbells,mat','side','shoulder,pregnancy',null,'db_bench_press',3,10,'reps','Elbows touch softly|Press up steadily'],
 ['db_bench_press','Dumbbell bench press','dumbbell','chest,triceps',2,'dumbbells,bench','side','shoulder,pregnancy','db_floor_press',null,3,10,'reps','Feet flat|Lower with control'],
 ['db_row','One-arm dumbbell row','dumbbell','back,biceps',1,'dumbbells,bench','side','lower_back',null,null,3,10,'reps_each','Flat back|Pull elbow to hip'],
 ['db_shoulder_press','Dumbbell shoulder press','dumbbell','shoulders,triceps',2,'dumbbells','front','shoulder,neck,high_bp','db_lateral_raise',null,3,10,'reps','Ribs down|Press straight up'],
 ['db_lateral_raise','Lateral raise','dumbbell','shoulders',1,'dumbbells','front','shoulder',null,'db_shoulder_press',3,12,'reps','Lift to shoulder height|No swinging'],
 ['db_curl','Biceps curl','dumbbell','biceps',1,'dumbbells','side','wrist',null,null,3,12,'reps','Elbows by your sides|Lower slowly'],
 ['db_triceps_ext','Overhead triceps extension','dumbbell','triceps',2,'dumbbells','side','shoulder,neck',null,null,3,10,'reps','Elbows point up|Do not arch'],
 ['db_reverse_lunge','Dumbbell reverse lunge','dumbbell','quads,glutes',3,'dumbbells','side','knee,lower_back','reverse_lunge',null,3,8,'reps_each','Weights by sides|Stay upright'],

 ['hamstring_stretch','Hamstring stretch','stretch','hamstrings',1,'mat','side','lower_back',null,null,1,30,'sec_each','Hinge gently|No bouncing'],
 ['chest_stretch','Doorway chest stretch','stretch','chest,shoulders',1,'','front','shoulder',null,null,1,30,'sec','Step through gently|Breathe'],
 ['hip_flexor_stretch','Half-kneeling hip flexor stretch','stretch','hips',1,'mat','side','knee',null,null,1,30,'sec_each','Tuck your hips|Stay tall'],
 ['childs_pose',"Child's pose",'stretch','back,hips',1,'mat','side','knee,pregnancy',null,null,1,40,'sec','Sit back to heels|Relax your neck'],
];
const list = s => (s ? s.split(',') : []);
export const EXERCISES = R.map(([id,name,category,muscles,level,equipment,view,contra,easier,harder,sets,amount,unit,cues]) => ({
  id, name, category, muscles: list(muscles), level, equipment: list(equipment), view,
  contraindications: list(contra), easier, harder,
  defaults: { sets, amount, unit, restSec: 45 },
  cues: cues.split('|'),
  animation: `anim/${id}.glb`, // added in 3b
  scoring: null,               // added in Phase 4
  reviewStatus: 'draft',
}));
/** Only trainer-reviewed exercises may reach users. */
export function availableExercises({ equipment = [], flags = [], maxLevel = 1 }, all = EXERCISES) {
  return all.filter(e => e.reviewStatus === 'trainer_reviewed' && e.level <= maxLevel
    && e.equipment.every(q => equipment.includes(q))
    && !e.contraindications.some(c => flags.includes(c)));
}

// Onboarding says "Pull-up bar", the library says "pullup_bar": translate (None/Other match nothing)
const EQ = { Dumbbells:'dumbbells', Bands:'bands', Bench:'bench', 'Pull-up bar':'pullup_bar', Kettlebell:'kettlebell', Mat:'mat' };
export const normalizeEquipment = list => list.map(x => EQ[x]).filter(Boolean);
