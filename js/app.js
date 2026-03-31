/* ============================================================
   APP.JS — Main controller, event listeners, modal logic
   ============================================================ */

window.App = {
  // Context for exercise modal
  _exModalCtx: null,

  init() {
    AppState.init();
    this.bindNavEvents();
    this.bindAthleteFields();
    this.bindWeekTabs();
    this.bindModals();
    Renderer.renderAll();
    this.restoreAthleteFields();
    this.setDefaultMonth();
    this.showToast('Program loaded ✓', 'success');
  },

  setDefaultMonth() {
    const monthInput = document.getElementById('program-month');
    if (!monthInput.value) {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      monthInput.value = AppState.program.athlete.month || `${y}-${m}`;
    }
  },

  restoreAthleteFields() {
    const a = AppState.program.athlete;
    if (a.name) document.getElementById('athlete-name').value = a.name;
    if (a.bodyweight) document.getElementById('athlete-bw').value = a.bodyweight;
    if (a.bwUnit) document.getElementById('bw-unit').value = a.bwUnit;
    if (a.month) document.getElementById('program-month').value = a.month;
    if (a.coachNotes) document.getElementById('coach-notes').value = a.coachNotes;
  },

  bindAthleteFields() {
    const fields = [
      { id: 'athlete-name', key: 'name' },
      { id: 'athlete-bw', key: 'bodyweight' },
      { id: 'bw-unit', key: 'bwUnit' },
      { id: 'program-month', key: 'month' },
      { id: 'coach-notes', key: 'coachNotes' }
    ];
    fields.forEach(({ id, key }) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', e => AppState.updateAthleteField(key, e.target.value));
        el.addEventListener('change', e => AppState.updateAthleteField(key, e.target.value));
      }
    });
  },

  bindNavEvents() {
    // Save
    document.getElementById('btn-save').addEventListener('click', () => {
      AppState.save();
      this.showToast('Program saved ✓', 'success');
    });

    // Print
    document.getElementById('btn-print').addEventListener('click', () => {
      window.print();
    });

    // Auto-populate
    document.getElementById('btn-populate').addEventListener('click', () => {
      if (confirm('Auto-populate Weeks 2–4 from Week 1?\n\nThis will overwrite exercises in weeks 2, 3, and 4 with auto-progressed data based on Week 1. Athlete entries (weights, effort ratings) in those weeks will be cleared.')) {
        AppState.autoPopulate();
        Renderer.renderAll();
        this.showToast('Weeks 2–4 auto-populated ✓', 'success');
      }
    });

    // Settings
    document.getElementById('btn-settings').addEventListener('click', () => {
      Renderer.renderSettingsModal();
      document.getElementById('settings-modal').classList.add('open');
    });

    // Reset / New Athlete
    document.getElementById('btn-reset').addEventListener('click', () => {
      if (confirm('Start a new athlete program?\n\nThis will clear the current program and load a fresh template. Your current data will be lost unless you saved it externally.')) {
        localStorage.removeItem('athletePlannerProgram');
        AppState.program = AppState._createDefaultProgram();
        AppState.activeWeek = 0;
        document.querySelectorAll('.week-tab').forEach((t, i) => t.classList.toggle('active', i === 0));
        this.restoreAthleteFields();
        Renderer.renderAll();
        // Clear athlete fields
        ['athlete-name','athlete-bw','coach-notes'].forEach(id => {
          const el = document.getElementById(id);
          if (el) el.value = '';
        });
        this.setDefaultMonth();
        this.showToast('New program created ✓', 'success');
      }
    });
  },

  bindWeekTabs() {
    document.querySelectorAll('.week-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const wi = parseInt(tab.dataset.week);
        AppState.activeWeek = wi;

        // Update tabs
        document.querySelectorAll('.week-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        // Update panels
        document.querySelectorAll('.week-panel').forEach(p => p.classList.remove('active'));
        const panel = document.querySelector(`.week-panel[data-week="${wi}"]`);
        if (panel) panel.classList.add('active');

        // Update intensity dots
        document.querySelectorAll('.idot').forEach(d => {
          d.classList.toggle('active', parseInt(d.dataset.week) === wi);
        });
      });
    });
  },

  bindModals() {
    // Settings modal
    ['close-settings', 'close-settings-btn'].forEach(id => {
      document.getElementById(id).addEventListener('click', () => {
        document.getElementById('settings-modal').classList.remove('open');
      });
    });

    document.getElementById('save-settings-btn').addEventListener('click', () => {
      this.saveSettings();
    });

    // Overlay click to close
    document.getElementById('settings-modal').addEventListener('click', e => {
      if (e.target === e.currentTarget) e.currentTarget.classList.remove('open');
    });

    // Exercise modal
    ['close-exercise', 'close-exercise-btn'].forEach(id => {
      document.getElementById(id).addEventListener('click', () => {
        document.getElementById('exercise-modal').classList.remove('open');
        this._exModalCtx = null;
      });
    });

    document.getElementById('exercise-modal').addEventListener('click', e => {
      if (e.target === e.currentTarget) {
        e.currentTarget.classList.remove('open');
        this._exModalCtx = null;
      }
    });

    document.getElementById('save-exercise-btn').addEventListener('click', () => {
      this.saveExercise();
    });

    // Exercise type toggle — show/hide fields based on type
    document.getElementById('ex-type').addEventListener('change', () => {
      this._syncExTypeDisplay();
    });
  },

  _syncExTypeDisplay() {
    const type = document.getElementById('ex-type').value;
    const mainLiftRow = document.getElementById('main-lift-row');
    const pctGroup = document.getElementById('ex-pct').closest('.field-group');
    const isMainRow = document.getElementById('ex-is-main').closest('.settings-row');

    if (type === 'main') {
      mainLiftRow.style.display = '';
      if (pctGroup) pctGroup.style.display = '';
      if (isMainRow) isMainRow.style.display = '';
    } else if (type === 'accessory') {
      mainLiftRow.style.display = '';
      if (pctGroup) pctGroup.style.display = 'none';
      if (isMainRow) isMainRow.style.display = '';
      document.getElementById('ex-is-main').checked = false;
    } else {
      // metcon
      mainLiftRow.style.display = 'none';
      if (isMainRow) isMainRow.style.display = 'none';
    }
  },

  openExerciseModal(ctx) {
    this._exModalCtx = ctx;
    const modal = document.getElementById('exercise-modal');
    const title = document.getElementById('exercise-modal-title');

    // Reset form to defaults
    document.getElementById('ex-name').value = '';
    document.getElementById('ex-type').value = 'accessory';
    document.getElementById('ex-sets').value = '3';
    document.getElementById('ex-reps').value = '8';
    document.getElementById('ex-pct').value = '';
    document.getElementById('ex-rpe').value = '6';
    document.getElementById('ex-is-main').checked = false;
    document.getElementById('ex-notes').value = '';

    if (ctx.mode === 'edit' && ctx.exId) {
      title.innerHTML = '<i class="fas fa-pen"></i> Edit Exercise';
      const ex = AppState.program.weeks[ctx.wi].days[ctx.di].exercises.find(e => e.id === ctx.exId);
      if (ex) {
        document.getElementById('ex-name').value = ex.name;
        document.getElementById('ex-type').value = ex.type;
        document.getElementById('ex-sets').value = ex.sets;
        document.getElementById('ex-reps').value = ex.reps;
        document.getElementById('ex-pct').value = ex.pct !== null && ex.pct !== undefined ? ex.pct : '';
        document.getElementById('ex-rpe').value = ex.rpe !== null && ex.rpe !== undefined ? ex.rpe : '';
        document.getElementById('ex-is-main').checked = !!ex.isMain;
        document.getElementById('ex-notes').value = ex.notes || '';
      }
    } else {
      title.innerHTML = '<i class="fas fa-plus-circle"></i> Add Exercise';
    }

    // Sync visibility after setting type
    this._syncExTypeDisplay();
    modal.classList.add('open');
  },

  saveExercise() {
    const ctx = this._exModalCtx;
    if (!ctx) return;

    const name = document.getElementById('ex-name').value.trim();
    if (!name) {
      this.showToast('Please enter an exercise name', 'error');
      return;
    }

    const type = document.getElementById('ex-type').value;
    const sets = parseInt(document.getElementById('ex-sets').value) || 3;
    const reps = document.getElementById('ex-reps').value.trim() || '8';
    const pctVal = document.getElementById('ex-pct').value;
    const pct = pctVal !== '' ? parseFloat(pctVal) : null;
    const rpeVal = document.getElementById('ex-rpe').value;
    const rpe = rpeVal !== '' ? parseFloat(rpeVal) : null;
    const isMain = document.getElementById('ex-is-main').checked;
    const notes = document.getElementById('ex-notes').value.trim();

    const exData = { name, type, sets, reps, pct, rpe, isMain, weight: '', notes };

    if (ctx.mode === 'edit' && ctx.exId) {
      const ex = AppState.program.weeks[ctx.wi].days[ctx.di].exercises.find(e => e.id === ctx.exId);
      if (ex) {
        Object.assign(ex, exData);
        AppState.save();
      }
    } else {
      AppState.addExercise(ctx.wi, ctx.di, exData);
    }

    document.getElementById('exercise-modal').classList.remove('open');
    this._exModalCtx = null;
    Renderer.renderAll();
    this.showToast(ctx.mode === 'edit' ? 'Exercise updated ✓' : 'Exercise added ✓', 'success');
  },

  saveSettings() {
    const targets = AppState.program.settings.weeklyTargets.map((wt, wi) => ({
      week: wi + 1,
      pct: parseFloat(document.getElementById(`sp-pct-${wi}`)?.value) || wt.pct,
      rpe: parseFloat(document.getElementById(`sp-rpe-${wi}`)?.value) || wt.rpe
    }));

    const accRPE = AppState.program.settings.accessoryRPE.map((ar, wi) => ({
      week: wi + 1,
      low: parseFloat(document.getElementById(`sa-low-${wi}`)?.value) || ar.low,
      high: parseFloat(document.getElementById(`sa-high-${wi}`)?.value) || ar.high
    }));

    const incLbs = parseFloat(document.getElementById('inc-lbs').value) || 15;
    const incKg = parseFloat(document.getElementById('inc-kg').value) || 7.5;
    const weightUnit = document.getElementById('weight-unit').value;

    AppState.updateSettings({
      weeklyTargets: targets,
      accessoryRPE: accRPE,
      incLbs,
      incKg,
      weightUnit
    });

    // Update week panel pct/rpe inputs to reflect new targets
    targets.forEach((wt, wi) => {
      AppState.program.weeks[wi].pct = wt.pct;
      AppState.program.weeks[wi].rpe = wt.rpe;
    });
    AppState.save();

    document.getElementById('settings-modal').classList.remove('open');
    Renderer.renderAll();
    this.showToast('Settings saved ✓', 'success');
  },

  showToast(msg, type = '') {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.className = 'toast show ' + type;
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
};

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
