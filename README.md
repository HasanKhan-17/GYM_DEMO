# 🏋️ Athlete Training Planner

A fully interactive, coach-to-athlete monthly/weekly workout planning web app built with vanilla HTML, CSS, and JavaScript.

---

## ✅ Completed Features

### Athlete Management
- **Athlete name & bodyweight** entry (with kg/lbs unit toggle)
- **Program month** field
- **Coach notes** area
- **Reset / New Athlete** button — clears and starts fresh

### 4-Week Monthly Block View
- **4 tabbed weeks** (Week 1–4) with color-coded intensity indicators
- **Per-week base % and RPE inputs** — adjustable individually per week
- **Intensity dots bar** — visual overview of all 4 weeks' percentages

### Daily Training Cards (Mon–Sat)
- **Session RPE scale 1–10** — athlete selects to communicate overall workout difficulty
- **Add/Edit/Remove exercises** per day via modal
- **Exercise types**: Main Lift, Accessory, Metcon/Conditioning
- Each exercise shows:
  - Sets × Reps
  - Percentage (main lifts)
  - Prescribed RPE (accessories show range, e.g. "RPE 5-6")
  - Coaching notes
  - **Weight entry field** for actual weight lifted

### Auto-Population (Week 1 → Weeks 2–4)
- Click **Auto-Populate** to copy Week 1 structure to Weeks 2–4
- **Main lifts**: percentages scale proportionally based on weekly targets
- **Accessories**: RPE band auto-progresses (5-6 → 6-7 → 7-8 → 8-9)
- **Accessory weights**: auto-increment by configurable amount (default 15 lbs / 7.5 kg)
- Bodyweight exercises (BW) are skipped for weight increment

### End-of-Week Top Sets Summary
- Up to **6 configurable main lift slots** per week
- Records: Lift name, Weight, Unit (kg/lbs), Reps
- Add/remove slots dynamically

### Program Settings Modal
- **Weekly intensity targets** — set % and RPE for each of the 4 weeks
- **Accessory RPE bands** per week (low/high)
- **Auto-increment amount** in both lbs and kg
- **Default weight unit** selector

### Data Persistence
- All data saved to **localStorage** automatically
- Loads previous session on page refresh

### Print / Export
- **Print button** — outputs a clean, print-friendly version (nav and controls hidden)

---

## 🗂️ File Structure

```
index.html          — Main app shell
css/
  style.css         — Full styling (dark athletic theme)
js/
  data.js           — State management, data model, auto-populate logic
  render.js         — All DOM rendering functions
  app.js            — Event bindings, modal controllers, main init
README.md
```

---

## 🚀 How to Use

1. **Open `index.html`** in a browser
2. Fill in **athlete name, bodyweight, program month**
3. Week 1 is pre-loaded with a sample Olympic weightlifting template
4. **Customize Week 1** — add/edit/remove exercises via the `+` button on each day card
5. Click **Auto-Populate** to fill Weeks 2–4 with auto-progressed data
6. Adjust **week-level % and RPE** from the Week Header or Settings
7. **Athletes fill in**: Session RPE (1–10 per day) and actual weight lifted per exercise
8. **Coach fills in**: End-of-week top sets
9. Use **Save** (💾) to persist, **Print** (🖨️) to export

---

## ⚙️ Key Behaviors

| Feature | Detail |
|---|---|
| Main lift % range | 0–200 with decimals |
| RPE scale | 1–10 with 0.5 increments |
| Accessory RPE progression | W1: 5-6 → W2: 6-7 → W3: 7-8 → W4: 8-9 |
| Weight auto-increment | Default: +15 lbs / +7.5 kg per week |
| Session RPE | Color-coded: green (easy) → red (maximal) |
| Data storage | localStorage (browser) |

---

## 🔄 Recommended Next Steps

- **Export to PDF** via server-side rendering or html2canvas
- **Multi-athlete roster** — save and switch between athlete profiles
- **Email/share program** — generate a shareable link or PDF export
- **1RM calculator** — auto-compute weights from percentages based on entered maxes
- **Progress charts** — visualize weekly top sets over time
- **Mobile app wrapper** — PWA or React Native wrapper for native feel
