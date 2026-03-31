/* ============================================================
   DATA.JS — Default program data and state management
   ============================================================ */

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function generateId() {
  return 'id_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
}

function createEmptyWeek(weekIndex) {
  const pcts = [70, 77.5, 85, 92.5];
  const rpes = [7, 7.5, 8.5, 9];
  return {
    weekIndex,
    pct: pcts[weekIndex],
    rpe: rpes[weekIndex],
    effortRatings: [null, null, null, null, null, null],
    days: DAY_NAMES.map(name => ({ name, exercises: [] })),
    topSets: []
  };
}

// Default exercises from the PDF rough draft
const DEFAULT_EXERCISES_WEEK1 = [
  // MONDAY
  {
    dayIndex: 0,
    exercises: [
      { name: 'Back Squat',    type: 'main',      sets: 5, reps: '5',  pct: 70, rpe: 7,   isMain: true,  weight: '', notes: '5×5 @ 70–75%' },
      { name: 'Strict Press',  type: 'main',      sets: 4, reps: '5',  pct: 65, rpe: 7,   isMain: true,  weight: '', notes: '4×5' },
      { name: 'Good Mornings', type: 'accessory', sets: 3, reps: '8',  pct: null, rpe: 6, isMain: false, weight: '', notes: '' },
      { name: 'Barbell Row',   type: 'accessory', sets: 4, reps: '12', pct: null, rpe: 6, isMain: false, weight: '', notes: '' }
    ]
  },
  // TUESDAY
  {
    dayIndex: 1,
    exercises: [
      { name: 'Hang Clean',           type: 'main',      sets: 5, reps: '3',  pct: 70, rpe: 7,   isMain: true,  weight: '', notes: '5×3' },
      { name: 'Power Jerk',           type: 'main',      sets: 5, reps: '2',  pct: 65, rpe: 7,   isMain: true,  weight: '', notes: '5×2' },
      { name: 'Barbell Curl',         type: 'accessory', sets: 4, reps: '12', pct: null, rpe: 6, isMain: false, weight: '', notes: '' },
      { name: 'Barbell Skull Crusher',type: 'accessory', sets: 4, reps: '12', pct: null, rpe: 6, isMain: false, weight: '', notes: '' }
    ]
  },
  // WEDNESDAY
  {
    dayIndex: 2,
    exercises: [
      { name: 'Hang Power Snatch',   type: 'main',      sets: 5, reps: '3',       pct: 65, rpe: 7,   isMain: true,  weight: '', notes: '5×3' },
      { name: 'DB Shoulder Press',   type: 'accessory', sets: 3, reps: '8',       pct: null, rpe: 6, isMain: false, weight: '', notes: '' },
      { name: 'DB Curl',             type: 'accessory', sets: 4, reps: '12',      pct: null, rpe: 6, isMain: false, weight: '', notes: '' },
      { name: 'Metcon: 4 Rounds — 10 T2B + 20 Cal Row', type: 'metcon', sets: 4, reps: 'circuit', pct: null, rpe: null, isMain: false, weight: '', notes: 'For time' }
    ]
  },
  // THURSDAY
  {
    dayIndex: 3,
    exercises: [
      { name: 'Snatch Balance',        type: 'main',      sets: 5, reps: '2', pct: 60, rpe: 7, isMain: true, weight: '', notes: '5×2' },
      { name: 'Front Squat',           type: 'main',      sets: 3, reps: '3', pct: 75, rpe: 7, isMain: true, weight: '', notes: '3×3' },
      { name: 'Split Jerk Behind Neck',type: 'main',      sets: 3, reps: '3', pct: 65, rpe: 7, isMain: true, weight: '', notes: '3×3' },
      { name: 'Pull-Ups',  type: 'accessory', sets: 4, reps: '10', pct: null, rpe: 6, isMain: false, weight: 'BW', notes: '' },
      { name: 'Push-Ups',  type: 'accessory', sets: 4, reps: '20', pct: null, rpe: 6, isMain: false, weight: 'BW', notes: '' }
    ]
  },
  // FRIDAY
  {
    dayIndex: 4,
    exercises: [
      { name: 'Back Squat',  type: 'main',      sets: 5, reps: '5',  pct: 70, rpe: 7,   isMain: true,  weight: '', notes: '5×5' },
      { name: 'Power Clean', type: 'main',      sets: 3, reps: '3',  pct: 60, rpe: 7,   isMain: true,  weight: '', notes: '3×3 @ 60–65%' },
      { name: 'Pull-Ups',    type: 'accessory', sets: 4, reps: '10', pct: null, rpe: 6, isMain: false, weight: 'BW', notes: '' },
      { name: 'Barbell Row', type: 'accessory', sets: 4, reps: '12', pct: null, rpe: 6, isMain: false, weight: '', notes: '' }
    ]
  },
  // SATURDAY
  {
    dayIndex: 5,
    exercises: [
      { name: 'Bench Press', type: 'main',      sets: 3, reps: '5',  pct: 70, rpe: 7,   isMain: true,  weight: '', notes: '3×5 Maintenance' },
      { name: 'Toes to Bar', type: 'accessory', sets: 4, reps: '10', pct: null, rpe: 6, isMain: false, weight: 'BW', notes: '' }
    ]
  }
];

// Default top-set slots for each week
const DEFAULT_TOP_SETS_TEMPLATE = [
  { lift: 'Back Squat',         unit: 'kg' },
  { lift: 'Hang Clean',         unit: 'kg' },
  { lift: 'Power Jerk',         unit: 'kg' },
  { lift: 'Snatch Balance',     unit: 'kg' },
  { lift: 'Front Squat',        unit: 'kg' },
  { lift: 'Bench Press',        unit: 'kg' }
];

/* ══════════════════════════════════════════════
   APP STATE
══════════════════════════════════════════════ */
window.AppState = {
  program: null,
  activeWeek: 0,

  init() {
    const saved = localStorage.getItem('athletePlannerProgram');
    if (saved) {
      try {
        this.program = JSON.parse(saved);
        this._migrate();
      } catch (e) {
        console.warn('Failed to load saved program, starting fresh.', e);
        this.program = this._createDefaultProgram();
      }
    } else {
      this.program = this._createDefaultProgram();
    }
  },

  _migrate() {
    // Ensure all required fields exist in loaded data
    if (!this.program.athlete) this.program.athlete = { name:'', bodyweight:'', bwUnit:'kg', month:'', coachNotes:'' };
    if (!this.program.settings) this.program.settings = this._defaultSettings();
    if (!this.program.settings.accessoryRPE) this.program.settings.accessoryRPE = this._defaultSettings().accessoryRPE;
    this.program.weeks.forEach((w, wi) => {
      if (!w.effortRatings) w.effortRatings = [null,null,null,null,null,null];
      if (!w.topSets) w.topSets = [];
      if (w.pct === undefined) w.pct = [70, 77.5, 85, 92.5][wi];
      if (w.rpe === undefined) w.rpe = [7, 7.5, 8.5, 9][wi];
    });
  },

  _defaultSettings() {
    return {
      weightUnit: 'lbs',
      incLbs: 15,
      incKg: 7.5,
      weeklyTargets: [
        { week: 1, pct: 70,   rpe: 7   },
        { week: 2, pct: 77.5, rpe: 7.5 },
        { week: 3, pct: 85,   rpe: 8.5 },
        { week: 4, pct: 92.5, rpe: 9   }
      ],
      accessoryRPE: [
        { week: 1, low: 5, high: 6 },
        { week: 2, low: 6, high: 7 },
        { week: 3, low: 7, high: 8 },
        { week: 4, low: 8, high: 9 }
      ]
    };
  },

  _createDefaultProgram() {
    const prog = {
      athlete: { name: '', bodyweight: '', bwUnit: 'kg', month: '', coachNotes: '' },
      settings: this._defaultSettings(),
      weeks: [0,1,2,3].map(wi => createEmptyWeek(wi))
    };

    // Seed Week 1 with default exercises
    DEFAULT_EXERCISES_WEEK1.forEach(({ dayIndex, exercises }) => {
      exercises.forEach(ex => {
        prog.weeks[0].days[dayIndex].exercises.push({ ...ex, id: generateId() });
      });
    });

    // Seed Week 1 top sets
    DEFAULT_TOP_SETS_TEMPLATE.forEach(ts => {
      prog.weeks[0].topSets.push({ ...ts, id: generateId(), weight: '', reps: '' });
    });

    // Auto-populate weeks 2–4 from week 1
    this._autoPopulate(prog);

    return prog;
  },

  save() {
    try {
      localStorage.setItem('athletePlannerProgram', JSON.stringify(this.program));
    } catch(e) {
      console.warn('Could not save to localStorage', e);
    }
  },

  _autoPopulate(prog) {
    const w1 = prog.weeks[0];
    const settings = prog.settings;

    for (let wi = 1; wi <= 3; wi++) {
      const weekTarget = settings.weeklyTargets[wi];
      const accRPE = settings.accessoryRPE[wi];
      const w1Target = settings.weeklyTargets[0];

      // Copy days + exercises from week 1
      w1.days.forEach((day, di) => {
        const prevWeekDay = prog.weeks[wi - 1].days[di];

        const newExercises = day.exercises.map(ex => {
          const newEx = { ...ex, id: generateId() };

          if (ex.type === 'main') {
            // Scale percentage proportionally from W1 base
            const ratio = (ex.pct != null && w1Target.pct) ? ex.pct / w1Target.pct : 1;
            newEx.pct = parseFloat((weekTarget.pct * ratio).toFixed(1));
            newEx.rpe = weekTarget.rpe;
          } else if (ex.type === 'accessory') {
            // Apply RPE band for this week
            newEx.rpe = `${accRPE.low}-${accRPE.high}`;

            // Auto-increment weight from previous week (skip BW)
            const prevEx = prevWeekDay.exercises.find(e => e.name === ex.name);
            const prevWeight = prevEx ? prevEx.weight : ex.weight;

            if (prevWeight && prevWeight !== 'BW' && prevWeight !== '') {
              const num = parseFloat(prevWeight);
              if (!isNaN(num)) {
                const inc = settings.weightUnit === 'kg' ? settings.incKg : settings.incLbs;
                newEx.weight = String(parseFloat((num + inc).toFixed(1)));
              } else {
                newEx.weight = '';
              }
            } else {
              newEx.weight = ex.weight; // BW stays BW, empty stays empty
            }
          }

          return newEx;
        });

        prog.weeks[wi].days[di].exercises = newExercises;
      });

      // Copy top-set slots (clear values)
      prog.weeks[wi].topSets = w1.topSets.map(ts => ({
        ...ts,
        id: generateId(),
        weight: '',
        reps: ''
      }));
    }
  },

  autoPopulate() {
    this._autoPopulate(this.program);
    this.save();
  },

  getWeek(wi) {
    return this.program.weeks[wi];
  },

  updateAthleteField(field, value) {
    this.program.athlete[field] = value;
    this.save();
  },

  updateWeekField(wi, field, value) {
    this.program.weeks[wi][field] = value;
    this.save();
  },

  updateEffort(wi, di, val) {
    this.program.weeks[wi].effortRatings[di] = val;
    this.save();
  },

  updateExerciseField(wi, di, exId, field, value) {
    const ex = this.program.weeks[wi].days[di].exercises.find(e => e.id === exId);
    if (ex) { ex[field] = value; this.save(); }
  },

  addExercise(wi, di, exData) {
    exData.id = generateId();
    this.program.weeks[wi].days[di].exercises.push(exData);
    this.save();
  },

  removeExercise(wi, di, exId) {
    const day = this.program.weeks[wi].days[di];
    day.exercises = day.exercises.filter(e => e.id !== exId);
    this.save();
  },

  updateTopSet(wi, tsId, field, value) {
    const ts = this.program.weeks[wi].topSets.find(t => t.id === tsId);
    if (ts) { ts[field] = value; this.save(); }
  },

  addTopSet(wi) {
    this.program.weeks[wi].topSets.push({
      id: generateId(),
      lift: 'New Lift',
      weight: '',
      reps: '',
      unit: this.program.settings.weightUnit
    });
    this.save();
  },

  removeTopSet(wi, tsId) {
    this.program.weeks[wi].topSets = this.program.weeks[wi].topSets.filter(t => t.id !== tsId);
    this.save();
  },

  updateSettings(newSettings) {
    Object.assign(this.program.settings, newSettings);
    this.save();
  }
};
