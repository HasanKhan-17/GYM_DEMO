/* ============================================================
   RENDER.JS — All DOM rendering functions
   ============================================================ */

window.Renderer = {

  renderAll() {
    this.renderWeekPanels();
    this.updateIntensityDots();
  },

  renderWeekPanels() {
    const container = document.getElementById('main-content');
    container.innerHTML = '';
    for (let wi = 0; wi < 4; wi++) {
      container.appendChild(this.buildWeekPanel(wi));
    }
    // Activate current week
    document.querySelectorAll('.week-panel').forEach(p => p.classList.remove('active'));
    const active = document.querySelector(`.week-panel[data-week="${AppState.activeWeek}"]`);
    if (active) active.classList.add('active');
  },

  buildWeekPanel(wi) {
    const week = AppState.getWeek(wi);
    const panel = el('div', { class: 'week-panel', 'data-week': wi });

    // Week header strip
    const strip = el('div', { class: 'week-header-strip' });
    const title = el('div', { class: 'week-title', 'data-week': wi });
    title.textContent = `WEEK ${wi + 1}`;
    strip.appendChild(title);

    // Week meta: PCT + RPE inputs
    const meta = el('div', { class: 'week-meta' });

    const pctWrap = el('div', { class: 'week-pct-input' });
    const pctLbl = el('label'); pctLbl.textContent = 'BASE %';
    const pctIn = el('input', {
      class: 'pct-input',
      type: 'number', min: '0', max: '200', step: '0.5',
      value: week.pct,
      title: 'Main lift base percentage for this week'
    });
    pctIn.addEventListener('change', e => {
      AppState.updateWeekField(wi, 'pct', parseFloat(e.target.value) || 0);
      this.updateIntensityDots();
    });
    pctWrap.append(pctLbl, pctIn);

    const rpeWrap = el('div', { class: 'week-pct-input' });
    const rpeLbl = el('label'); rpeLbl.textContent = 'RPE';
    const rpeIn = el('input', {
      class: 'rpe-input',
      type: 'number', min: '1', max: '10', step: '0.5',
      value: week.rpe,
      title: 'Target RPE for main lifts this week'
    });
    rpeIn.addEventListener('change', e => {
      AppState.updateWeekField(wi, 'rpe', parseFloat(e.target.value) || 0);
    });
    rpeWrap.append(rpeLbl, rpeIn);

    meta.append(pctWrap, rpeWrap);
    strip.append(meta);
    panel.appendChild(strip);

    // Days grid
    const grid = el('div', { class: 'days-grid' });
    week.days.forEach((day, di) => {
      grid.appendChild(this.buildDayCard(wi, di, day, week));
    });
    panel.appendChild(grid);

    // End-of-week summary
    panel.appendChild(this.buildWeekSummary(wi, week));

    return panel;
  },

  buildDayCard(wi, di, day, week) {
    const card = el('div', { class: 'day-card' });

    // Header
    const header = el('div', { class: 'day-header' });
    const nameEl = el('div', { class: 'day-name' });
    nameEl.textContent = day.name.toUpperCase();

    const actions = el('div', { class: 'day-actions' });
    const addBtn = el('button', {
      class: 'day-add-btn',
      title: 'Add exercise to this day'
    });
    addBtn.innerHTML = '<i class="fas fa-plus"></i>';
    addBtn.addEventListener('click', () => {
      window.App.openExerciseModal({ wi, di, mode: 'add' });
    });
    actions.appendChild(addBtn);
    header.append(nameEl, actions);
    card.appendChild(header);

    // Athlete effort row
    card.appendChild(this.buildEffortRow(wi, di, week.effortRatings[di]));

    // Exercise list
    const list = el('div', { class: 'exercise-list' });
    if (day.exercises.length === 0) {
      const empty = el('div', { class: 'empty-day' });
      empty.innerHTML = '<i class="fas fa-plus-circle"></i><span>No exercises yet — click + to add</span>';
      list.appendChild(empty);
    } else {
      day.exercises.forEach(ex => {
        list.appendChild(this.buildExerciseItem(wi, di, ex));
      });
    }
    card.appendChild(list);
    return card;
  },

  buildEffortRow(wi, di, currentVal) {
    const row = el('div', { class: 'effort-row' });
    const lbl = el('span', { class: 'effort-label' });
    lbl.textContent = 'SESSION RPE';
    const scale = el('div', { class: 'effort-scale' });

    for (let v = 1; v <= 10; v++) {
      const btn = el('button', {
        class: 'effort-btn' + (currentVal === v ? ' selected' : ''),
        'data-val': v,
        title: `Session RPE ${v}`
      });
      btn.textContent = v;
      btn.addEventListener('click', () => {
        // Toggle off if same value clicked
        const newVal = currentVal === v ? null : v;
        AppState.updateEffort(wi, di, newVal);
        // Re-render just this row
        const newRow = this.buildEffortRow(wi, di, newVal);
        row.replaceWith(newRow);
      });
      scale.appendChild(btn);
    }

    row.append(lbl, scale);
    return row;
  },

  buildExerciseItem(wi, di, ex) {
    const item = el('div', {
      class: `exercise-item is-${ex.type}`,
      'data-exid': ex.id
    });

    // Top row: name + badge + controls
    const top = el('div', { class: 'exercise-top' });

    const nameDiv = el('div', { class: `exercise-name ${ex.type}` });
    nameDiv.textContent = ex.name;

    const badge = el('span', { class: `ex-badge ${ex.type}` });
    badge.textContent = ex.type === 'main' ? 'MAIN' : ex.type === 'metcon' ? 'METCON' : 'ACC';

    const controls = el('div', { class: 'ex-controls' });
    const editBtn = el('button', { class: 'ex-ctrl-btn', title: 'Edit exercise' });
    editBtn.innerHTML = '<i class="fas fa-pen"></i>';
    editBtn.addEventListener('click', () => {
      window.App.openExerciseModal({ wi, di, mode: 'edit', exId: ex.id });
    });
    const delBtn = el('button', { class: 'ex-ctrl-btn danger', title: 'Remove exercise' });
    delBtn.innerHTML = '<i class="fas fa-trash"></i>';
    delBtn.addEventListener('click', () => {
      if (confirm(`Remove "${ex.name}" from this day?`)) {
        AppState.removeExercise(wi, di, ex.id);
        item.remove();
      }
    });
    controls.append(editBtn, delBtn);

    top.append(nameDiv, badge, controls);
    item.appendChild(top);

    // Meta chips: sets x reps, pct, rpe
    const meta = el('div', { class: 'exercise-meta' });

    if (ex.sets && ex.reps) {
      const setsChip = el('span', { class: 'meta-chip' });
      setsChip.textContent = `${ex.sets} × ${ex.reps}`;
      meta.appendChild(setsChip);
    }

    if (ex.pct !== null && ex.pct !== undefined && ex.type === 'main') {
      const pctChip = el('span', { class: 'meta-chip pct' });
      pctChip.textContent = `${ex.pct}%`;
      meta.appendChild(pctChip);
    }

    if (ex.rpe !== null && ex.rpe !== undefined && ex.type !== 'metcon') {
      const rpeChip = el('span', { class: 'meta-chip rpe' });
      rpeChip.textContent = typeof ex.rpe === 'string' ? `RPE ${ex.rpe}` : `RPE ${ex.rpe}`;
      meta.appendChild(rpeChip);
    }

    item.appendChild(meta);

    // Notes
    if (ex.notes) {
      const notesEl = el('div', { class: 'ex-notes-text' });
      notesEl.textContent = ex.notes;
      item.appendChild(notesEl);
    }

    // Weight entry (not for bodyweight-only exercises)
    if (ex.type !== 'metcon') {
      item.appendChild(this.buildExerciseEntry(wi, di, ex));
    }

    return item;
  },

  buildExerciseEntry(wi, di, ex) {
    const entry = el('div', { class: 'exercise-entry' });
    const unit = AppState.program.settings.weightUnit;

    // Weight row
    const weightRow = el('div', { class: 'entry-row' });
    const wLabel = el('span', { class: 'entry-label' });
    wLabel.textContent = ex.type === 'main' ? 'TOP SET' : 'WEIGHT';
    const wInput = el('input', {
      class: 'entry-input',
      type: 'text',
      placeholder: ex.weight === 'BW' ? 'Bodyweight' : `Enter weight…`,
      value: ex.weight || ''
    });
    wInput.addEventListener('change', e => {
      AppState.updateExerciseField(wi, di, ex.id, 'weight', e.target.value);
    });
    const wUnit = el('span', { class: 'entry-unit' });
    wUnit.textContent = ex.weight === 'BW' ? '' : unit;
    weightRow.append(wLabel, wInput, wUnit);
    entry.appendChild(weightRow);

    return entry;
  },

  buildWeekSummary(wi, week) {
    const section = el('div', { class: 'week-summary' });

    const header = el('div', { class: 'summary-header' });
    const title = el('div', { class: 'summary-title' });
    title.innerHTML = `<i class="fas fa-trophy"></i> WEEK ${wi + 1} — TOP SETS & RESULTS`;

    const addBtn = el('button', { class: 'add-top-set-btn' });
    addBtn.innerHTML = '<i class="fas fa-plus"></i> ADD LIFT';
    addBtn.addEventListener('click', () => {
      AppState.addTopSet(wi);
      Renderer.renderAll();
    });

    header.append(title, addBtn);
    section.appendChild(header);

    const body = el('div', { class: 'summary-body' });

    if (week.topSets.length === 0) {
      const empty = el('div', { style: 'color:var(--text3);font-size:0.85rem;padding:12px;' });
      empty.textContent = 'No top sets recorded yet. Click "Add Lift" to track a main lift result.';
      body.appendChild(empty);
    } else {
      week.topSets.forEach(ts => {
        body.appendChild(this.buildTopSetCard(wi, ts));
      });
    }

    section.appendChild(body);
    return section;
  },

  buildTopSetCard(wi, ts) {
    const card = el('div', { class: 'top-set-card' });

    const liftLabel = el('div', { class: 'top-set-label' });
    liftLabel.textContent = 'LIFT';
    const liftInput = el('input', {
      class: 'top-set-input',
      type: 'text',
      value: ts.lift || '',
      placeholder: 'Lift name…',
      style: 'width:100%;text-align:left;font-size:0.9rem;font-weight:600;'
    });
    liftInput.addEventListener('change', e => {
      AppState.updateTopSet(wi, ts.id, 'lift', e.target.value);
    });

    card.append(liftLabel, liftInput);

    const resultLabel = el('div', { class: 'top-set-label' });
    resultLabel.textContent = 'TOP SET';
    card.appendChild(resultLabel);

    const inputsRow = el('div', { class: 'top-set-inputs' });

    const weightIn = el('input', {
      class: 'top-set-input',
      type: 'number', min: '0', step: '0.5',
      placeholder: 'Weight',
      value: ts.weight || '',
      style: 'width:90px;'
    });
    weightIn.addEventListener('change', e => {
      AppState.updateTopSet(wi, ts.id, 'weight', e.target.value);
    });

    const unitSel = el('select', { class: 'top-set-input', style: 'width:60px;font-size:0.8rem;' });
    ['kg', 'lbs'].forEach(u => {
      const opt = el('option', { value: u });
      opt.textContent = u;
      if (u === (ts.unit || 'kg')) opt.selected = true;
      unitSel.appendChild(opt);
    });
    unitSel.addEventListener('change', e => {
      AppState.updateTopSet(wi, ts.id, 'unit', e.target.value);
    });

    const xSpan = el('span', { class: 'top-set-x' }); xSpan.textContent = '×';

    const repsIn = el('input', {
      class: 'top-set-input',
      type: 'number', min: '1', step: '1',
      placeholder: 'Reps',
      value: ts.reps || '',
      style: 'width:70px;'
    });
    repsIn.addEventListener('change', e => {
      AppState.updateTopSet(wi, ts.id, 'reps', e.target.value);
    });

    const repsLabel = el('span', { class: 'top-set-x' }); repsLabel.textContent = 'reps';

    const delBtn = el('button', {
      class: 'ex-ctrl-btn danger',
      title: 'Remove this top-set slot',
      style: 'margin-left:auto;'
    });
    delBtn.innerHTML = '<i class="fas fa-trash"></i>';
    delBtn.addEventListener('click', () => {
      if (confirm(`Remove "${ts.lift}" from top sets?`)) {
        AppState.removeTopSet(wi, ts.id);
        Renderer.renderAll();
      }
    });

    inputsRow.append(weightIn, unitSel, xSpan, repsIn, repsLabel, delBtn);
    card.appendChild(inputsRow);

    return card;
  },

  updateIntensityDots() {
    document.querySelectorAll('.idot').forEach(dot => {
      const wi = parseInt(dot.dataset.week);
      const week = AppState.getWeek(wi);
      dot.innerHTML = `W${wi+1}<br>${week.pct}%`;
    });
  },

  renderSettingsModal() {
    const grid = document.getElementById('settings-grid');
    const rpeGrid = document.getElementById('rpe-settings-grid');
    grid.innerHTML = '';
    rpeGrid.innerHTML = '';

    const settings = AppState.program.settings;

    settings.weeklyTargets.forEach((wt, wi) => {
      const card = el('div', { class: 'setting-card' });
      const title = el('div', { class: 'setting-card-title' });
      title.textContent = `WEEK ${wi + 1}`;
      card.appendChild(title);

      const pctRow = el('div', { class: 'setting-card-row' });
      const pctLbl = el('span', { class: 'setting-card-label' }); pctLbl.textContent = '%';
      const pctIn = el('input', {
        class: 'setting-input',
        type: 'number', min: '0', max: '200', step: '0.5',
        value: wt.pct
      });
      pctIn.id = `sp-pct-${wi}`;
      pctRow.append(pctLbl, pctIn);

      const rpeRow = el('div', { class: 'setting-card-row' });
      const rpeLbl = el('span', { class: 'setting-card-label' }); rpeLbl.textContent = 'RPE';
      const rpeIn = el('input', {
        class: 'setting-input',
        type: 'number', min: '1', max: '10', step: '0.5',
        value: wt.rpe
      });
      rpeIn.id = `sp-rpe-${wi}`;
      rpeRow.append(rpeLbl, rpeIn);

      card.append(pctRow, rpeRow);
      grid.appendChild(card);
    });

    settings.accessoryRPE.forEach((ar, wi) => {
      const card = el('div', { class: 'setting-card' });
      const title = el('div', { class: 'setting-card-title' });
      title.textContent = `WEEK ${wi + 1} ACC RPE`;
      card.appendChild(title);

      const lowRow = el('div', { class: 'setting-card-row' });
      const lowLbl = el('span', { class: 'setting-card-label' }); lowLbl.textContent = 'LOW';
      const lowIn = el('input', {
        class: 'setting-input',
        type: 'number', min: '1', max: '10', step: '0.5',
        value: ar.low
      });
      lowIn.id = `sa-low-${wi}`;
      lowRow.append(lowLbl, lowIn);

      const highRow = el('div', { class: 'setting-card-row' });
      const highLbl = el('span', { class: 'setting-card-label' }); highLbl.textContent = 'HIGH';
      const highIn = el('input', {
        class: 'setting-input',
        type: 'number', min: '1', max: '10', step: '0.5',
        value: ar.high
      });
      highIn.id = `sa-high-${wi}`;
      highRow.append(highLbl, highIn);

      card.append(lowRow, highRow);
      rpeGrid.appendChild(card);
    });

    // Weight settings
    document.getElementById('inc-lbs').value = settings.incLbs;
    document.getElementById('inc-kg').value = settings.incKg;
    document.getElementById('weight-unit').value = settings.weightUnit;
  }
};

/* ── Helper ── */
function el(tag, attrs = {}) {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  return e;
}
