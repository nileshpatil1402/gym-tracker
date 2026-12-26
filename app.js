// App State & Logic for Gym & 7-Day Diet Tracker (No Lunch, tracker.jpeg structure)

const STORAGE_KEYS = {
  WORKOUT_DONE: "gymtracker_workout_done_v1",
  WORKOUT_SETS: "gymtracker_workout_sets_v1",
  DIET_CHECKS: "gymtracker_diet_checks_v2",
  WATER: "gymtracker_water_ml_v1",
  ALARMS: "gymtracker_alarms_v6",
  MONTHLY_HISTORY: "gymtracker_monthly_history_v1"
};

const DAY_IDS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

let state = {
  selectedDayId: DAY_IDS[new Date().getDay()],
  completedExercises: loadJSON(STORAGE_KEYS.WORKOUT_DONE, {}),
  completedSets: loadJSON(STORAGE_KEYS.WORKOUT_SETS, {}),
  dietChecks: loadJSON(STORAGE_KEYS.DIET_CHECKS, {}),
  waterMl: loadJSON(STORAGE_KEYS.WATER, 0),
  alarms: loadJSON(STORAGE_KEYS.ALARMS, DEFAULT_ALARMS),
  monthlyHistory: loadJSON(STORAGE_KEYS.MONTHLY_HISTORY, {}),
  viewYear: new Date().getFullYear(),
  viewMonth: new Date().getMonth(),
  dayFilter: "all"
};

let restInterval = null;
let restSecondsLeft = 60;
let lastTriggeredMinute = "";
let activeAlarm = null;
let alarmLoopInterval = null;
let audioCtx = null;

let lastSyncedUpdatedAt = 0;

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getSyncPayload() {
  return {
    completedExercises: state.completedExercises,
    completedSets: state.completedSets,
    dietChecks: state.dietChecks,
    waterMl: state.waterMl,
    alarms: state.alarms,
    monthlyHistory: state.monthlyHistory
  };
}

function applySyncedData(data) {
  if (!data || typeof data !== "object") return;
  if (data.completedExercises) state.completedExercises = data.completedExercises;
  if (data.completedSets) state.completedSets = data.completedSets;
  if (data.dietChecks) state.dietChecks = data.dietChecks;
  if (typeof data.waterMl === "number") state.waterMl = data.waterMl;
  if (Array.isArray(data.alarms)) state.alarms = data.alarms;
  if (data.monthlyHistory) state.monthlyHistory = data.monthlyHistory;

  saveJSON(STORAGE_KEYS.WORKOUT_DONE, state.completedExercises);
  saveJSON(STORAGE_KEYS.WORKOUT_SETS, state.completedSets);
  saveJSON(STORAGE_KEYS.DIET_CHECKS, state.dietChecks);
  saveJSON(STORAGE_KEYS.WATER, state.waterMl);
  saveJSON(STORAGE_KEYS.ALARMS, state.alarms);
  saveJSON(STORAGE_KEYS.MONTHLY_HISTORY, state.monthlyHistory);
}

function rerenderAllSyncedUI() {
  renderTodayDashboard();
  renderWorkoutDays();
  renderDietTable();
  renderWater();
  renderAlarms();
  renderDashboard();
}

async function pushStateToServer() {
  try {
    const res = await fetch("/api/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: getSyncPayload() })
    });
    if (res.ok) {
      const record = await res.json();
      if (record.updatedAt) lastSyncedUpdatedAt = record.updatedAt;
    }
  } catch {
    // Offline or file:// fallback: localStorage remains active
  }
}

async function pullStateFromServer(isInitial = false) {
  try {
    const res = await fetch("/api/state", { cache: "no-store" });
    if (!res.ok) return;
    const record = await res.json();
    const hasServerData = record && record.data && Object.keys(record.data).length > 0;

    if (isInitial && !hasServerData) {
      await pushStateToServer();
      return;
    }

    if (hasServerData && record.updatedAt > lastSyncedUpdatedAt) {
      lastSyncedUpdatedAt = record.updatedAt;
      applySyncedData(record.data);
      rerenderAllSyncedUI();
    }
  } catch {
    // Ignore when running offline
  }
}

function startMultiDeviceSync() {
  pullStateFromServer(true);
  setInterval(() => pullStateFromServer(false), 3000);
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ==================== INITIALIZATION ====================
document.addEventListener("DOMContentLoaded", () => {
  initTabs();
  initTodaySelector();
  renderProfile();
  renderTodayDashboard();
  renderWorkoutDays();
  renderFitnessTips();
  renderDietTable();
  renderWater();
  renderAlarms();
  renderDashboard();
  initForms();
  initHeroMotion();
  startClockAndAlarmLoop();
  startMultiDeviceSync();
});

// ==================== TABS ====================
function initTabs() {
  document.getElementById("dayFilterSelect").addEventListener("change", (e) => {
    state.dayFilter = e.target.value;
    renderWorkoutDays();
  });

  // Highlight active item in mobile bottom navigation bar
  const mobileNavItems = document.querySelectorAll(".m-nav-item");
  mobileNavItems.forEach((item) => {
    item.addEventListener("click", () => {
      mobileNavItems.forEach((n) => n.classList.remove("active"));
      item.classList.add("active");
    });
  });
}

// ==================== TODAY'S DASHBOARD ====================
function initTodaySelector() {
  const sel = document.getElementById("todayDaySelect");
  sel.innerHTML = WORKOUT_DAYS.map(
    (d) => `<option value="${d.id}" ${d.id === state.selectedDayId ? "selected" : ""}>${d.day} – ${d.focus}</option>`
  ).join("");

  sel.addEventListener("change", (e) => {
    state.selectedDayId = e.target.value;
    renderTodayDashboard();
  });
}

function renderTodayDashboard() {
  const dayDiet = WEEKLY_DIET_PLAN.find((d) => d.id === state.selectedDayId) || WEEKLY_DIET_PLAN[0];
  const dayWorkout = WORKOUT_DAYS.find((d) => d.id === state.selectedDayId) || WORKOUT_DAYS[0];

  // Today's 4 Diet Slots (No Lunch)
  const slots = [
    { key: "breakfast", label: "Breakfast", time: "08:10", food: dayDiet.breakfast, color: "#168a24" },
    { key: "snacks", label: "Snacks", time: "11:00", food: dayDiet.snacks, color: "#f97316" },
    { key: "preWorkout", label: "Pre-Workout", time: "18:30", food: dayDiet.preWorkout, color: "#581c87" },
    { key: "dinner", label: "Dinner", time: "20:50", food: dayDiet.dinner, color: "#0d9488" }
  ];

  document.getElementById("todayDietList").innerHTML = slots
    .map((s) => {
      const checkId = `${dayDiet.id}-${s.key}`;
      const isDone = !!state.dietChecks[checkId];
      return `
      <label class="today-diet-row ${isDone ? "done" : ""}" style="--row-color: ${s.color}; cursor: pointer;">
        <div class="today-diet-left">
          <input type="checkbox" ${isDone ? "checked" : ""} onchange="toggleDietMeal('${checkId}')" />
          <div>
            <div><span class="slot-badge">${escapeHTML(s.label)}</span> <span class="slot-time">${escapeHTML(s.time)}</span></div>
            <div class="slot-food">${escapeHTML(s.food)}</div>
          </div>
        </div>
      </label>`;
    })
    .join("");

  // Mini Timing List
  document.getElementById("todayTimingList").innerHTML = DAILY_TIMING.map(
    (t) => `
    <div class="mini-timing-item">
      <strong>${t.icon} ${escapeHTML(t.time)}</strong>
      <span>${escapeHTML(t.title)}</span>
    </div>`
  ).join("");

  // Today's Workout Grid
  const doneCount = dayWorkout.exercises.filter((ex) => state.completedExercises[ex.id]).length;
  const exTotal = dayWorkout.exercises.length;
  document.getElementById("todayWorkoutHeader").textContent = `🏋️ ${dayWorkout.day} – ${dayWorkout.focus}`;
  document.getElementById("todayWorkoutProgress").textContent = `${doneCount} / ${exTotal} Done`;

  // Update Hero Center "TODAY PROGRESS" Card
  const mealKeys = ["breakfast", "snacks", "preWorkout", "dinner"];
  const mealDone = mealKeys.filter((k) => state.dietChecks[`${dayDiet.id}-${k}`]).length;
  const todayTotal = exTotal + mealKeys.length;
  const todayDone = doneCount + mealDone;
  const todayPct = todayTotal ? Math.round((todayDone / todayTotal) * 100) : 0;

  const heroTodayPctEl = document.getElementById("heroTodayPct");
  if (heroTodayPctEl) {
    heroTodayPctEl.textContent = `${todayPct}%`;
    document.getElementById("heroTodayText").textContent = `${doneCount} / ${exTotal} Exercises · ${mealDone} / 4 Meals`;
    document.getElementById("heroTodayFill").style.width = `${todayPct}%`;
  }

  document.getElementById("todayWorkoutGrid").innerHTML = dayWorkout.exercises
    .map((ex, idx) => renderExerciseCardHTML(ex, idx))
    .join("");
}

// ==================== PROFILE & WORKOUT ====================
function renderProfile() {
  const items = [
    { label: "Weight", value: PROFILE_DATA.weight },
    { label: "Height", value: PROFILE_DATA.height },
    { label: "Goal", value: PROFILE_DATA.goal },
    { label: "Gym Timing", value: PROFILE_DATA.gymTiming },
    { label: "Workout Duration", value: PROFILE_DATA.duration },
    { label: "Equipment", value: PROFILE_DATA.equipment },
    { label: "Status", value: PROFILE_DATA.status }
  ];

  document.getElementById("profileGrid").innerHTML = items
    .map(
      (item) => `
      <div class="profile-item">
        <div class="profile-item-label">${escapeHTML(item.label)}</div>
        <div class="profile-item-value">${escapeHTML(item.value)}</div>
      </div>`
    )
    .join("");
}

function getTargetSets(ex) {
  const match = String(ex.setsReps || "").match(/^(\d+)\s*[×x]/i);
  return match ? parseInt(match[1], 10) : 1;
}

function renderExerciseCardHTML(ex, idx) {
  const targetSets = getTargetSets(ex);
  const doneSets = Math.min(targetSets, state.completedSets[ex.id] || (state.completedExercises[ex.id] ? targetSets : 0));
  const isDone = doneSets >= targetSets;

  return `
  <article class="exercise-card ${isDone ? "completed" : ""}">
    <div class="exercise-img-wrap">
      <img src="${escapeHTML(ex.image)}" alt="${escapeHTML(ex.name)}" loading="lazy" />
      <span class="equip-badge">${escapeHTML(ex.equipment)}</span>
      <span class="exercise-num">${idx + 1}</span>
    </div>
    <div class="exercise-body">
      <h4 class="exercise-name">${escapeHTML(ex.name)}</h4>
      <span class="exercise-sets">${escapeHTML(ex.setsReps)}</span>
      <p class="exercise-tip">${escapeHTML(ex.tip)}</p>
      <div class="exercise-actions">
        <button type="button" class="mark-set-btn ${isDone ? "done" : ""}" onclick="incrementExerciseSet('${ex.id}', ${targetSets})">
          <span class="set-box">${isDone ? "✓" : "+"}</span>
          <span>${isDone ? "Done ✓" : "Mark Done"}</span>
        </button>
        <div class="set-counter-pill ${isDone ? "done" : ""}">
          <span>${doneSets} / ${targetSets} ${targetSets === 1 ? "Set" : "Sets"}</span>
          ${doneSets > 0 ? `<button type="button" class="set-dec-btn" onclick="decrementExerciseSet('${ex.id}', ${targetSets})" title="Undo 1 set">−</button>` : ""}
        </div>
      </div>
    </div>
  </article>`;
}

function renderWorkoutDays() {
  const container = document.getElementById("daysContainer");
  const filteredDays =
    state.dayFilter === "all"
      ? WORKOUT_DAYS
      : WORKOUT_DAYS.filter((d) => d.id === state.dayFilter);

  container.innerHTML = filteredDays
    .map((dayObj) => {
      const doneCount = dayObj.exercises.filter((ex) => state.completedExercises[ex.id]).length;
      const totalCount = dayObj.exercises.length;
      return `
      <section class="day-section" style="--day-accent: ${dayObj.accent}; --day-accent-bg: ${dayObj.accentBg};">
        <div class="day-header">
          <div class="day-title-group">
            <span class="day-badge">${escapeHTML(dayObj.day)}</span>
            <h3 class="day-focus">${escapeHTML(dayObj.focus)}</h3>
          </div>
          <span class="day-progress-pill">${doneCount} / ${totalCount} Completed</span>
        </div>
        <div class="exercises-grid">
          ${dayObj.exercises.map((ex, idx) => renderExerciseCardHTML(ex, idx)).join("")}
        </div>
      </section>`;
    })
    .join("");

  updateWeeklyProgress();
}

function incrementExerciseSet(exId, targetSets) {
  const current = state.completedSets[exId] || 0;
  const next = current < targetSets ? current + 1 : targetSets;
  state.completedSets[exId] = next;
  state.completedExercises[exId] = next >= targetSets;
  saveJSON(STORAGE_KEYS.WORKOUT_SETS, state.completedSets);
  saveJSON(STORAGE_KEYS.WORKOUT_DONE, state.completedExercises);
  renderWorkoutDays();
  renderTodayDashboard();
  pushStateToServer();
}

function decrementExerciseSet(exId, targetSets) {
  const current = state.completedSets[exId] || 0;
  const next = Math.max(0, current - 1);
  state.completedSets[exId] = next;
  state.completedExercises[exId] = next >= targetSets;
  saveJSON(STORAGE_KEYS.WORKOUT_SETS, state.completedSets);
  saveJSON(STORAGE_KEYS.WORKOUT_DONE, state.completedExercises);
  renderWorkoutDays();
  renderTodayDashboard();
  pushStateToServer();
}

function updateWeeklyProgress() {
  const allExercises = WORKOUT_DAYS.flatMap((d) => d.exercises);
  const completed = allExercises.filter((ex) => state.completedExercises[ex.id]).length;
  const total = allExercises.length;
  const pct = total ? Math.round((completed / total) * 100) : 0;

  const pctEl = document.getElementById("heroProgressPct");
  if (pctEl) pctEl.textContent = `${pct}%`;
  const textEl = document.getElementById("weeklyProgressText");
  const fillEl = document.getElementById("weeklyProgressFill");
  if (textEl) textEl.textContent = `${completed} / ${total} Exercises Completed`;
  if (fillEl) fillEl.style.width = `${pct}%`;
  renderDashboard();
}

function resetWeeklyWorkout() {
  if (!confirm("Reset all completed workout checkboxes for this week?")) return;
  state.completedExercises = {};
  state.completedSets = {};
  saveJSON(STORAGE_KEYS.WORKOUT_DONE, state.completedExercises);
  saveJSON(STORAGE_KEYS.WORKOUT_SETS, state.completedSets);
  renderWorkoutDays();
  renderTodayDashboard();
  pushStateToServer();
}

function renderFitnessTips() {
  document.getElementById("fitnessTipsGrid").innerHTML = FITNESS_TIPS.map(
    (tip) => `
    <div class="tip-card">
      <div class="tip-icon">${tip.icon}</div>
      <h3>${escapeHTML(tip.title)}</h3>
      <p>${escapeHTML(tip.desc)}</p>
    </div>`
  ).join("");
}

// ==================== 7-DAY DIET TABLE & WATER ====================
function renderDietTable() {
  const tbody = document.getElementById("dietTableBody");
  tbody.innerHTML = WEEKLY_DIET_PLAN.map((row) => {
    const cell = (key, text, label) => {
      const isDone = !!state.dietChecks[`${row.id}-${key}`];
      return `<td class="${isDone ? "diet-cell-done" : ""}" data-label="${label}">${escapeHTML(text)}</td>`;
    };

    return `
    <tr>
      <td class="day-cell">${escapeHTML(row.day)}</td>
      ${cell("breakfast", row.breakfast, "Breakfast")}
      ${cell("snacks", row.snacks, "Snacks")}
      ${cell("preWorkout", row.preWorkout, "Pre-Workout")}
      ${cell("dinner", row.dinner, "Dinner")}
    </tr>`;
  }).join("");
}

function toggleDietMeal(checkId) {
  state.dietChecks[checkId] = !state.dietChecks[checkId];
  saveJSON(STORAGE_KEYS.DIET_CHECKS, state.dietChecks);
  renderDietTable();
  renderTodayDashboard();
  renderDashboard();
  pushStateToServer();
}

function resetDietWeek() {
  if (!confirm("Reset all diet meal checkboxes for the week?")) return;
  state.dietChecks = {};
  saveJSON(STORAGE_KEYS.DIET_CHECKS, state.dietChecks);
  renderDietTable();
  renderTodayDashboard();
  renderDashboard();
}

function changeWater(delta) {
  state.waterMl = Math.max(0, Math.min(5000, state.waterMl + delta));
  saveJSON(STORAGE_KEYS.WATER, state.waterMl);
  renderWater();
  pushStateToServer();
}

function renderWater() {
  const pct = Math.min(100, Math.round((state.waterMl / 3000) * 100));
  const glasses = Math.round(state.waterMl / 250);

  document.getElementById("todayWaterBadge").textContent = `${state.waterMl} / 3000 ml`;
  document.getElementById("todayWaterFill").style.width = `${pct}%`;
  document.getElementById("todayWaterText").textContent = `${glasses} glasses (Goal: 12 × 250 ml)`;
  renderDashboard();
}

// ==================== FORMS ====================
function initForms() {
  document.getElementById("addAlarmForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const time = document.getElementById("alarmTime").value;
    const label = document.getElementById("alarmLabel").value.trim();
    const category = document.getElementById("alarmCategory").value;
    if (!time || !label) return;

    state.alarms.push({
      id: "alm-" + Date.now(),
      time,
      label,
      category,
      enabled: true
    });
    state.alarms.sort((a, b) => a.time.localeCompare(b.time));
    saveJSON(STORAGE_KEYS.ALARMS, state.alarms);
    e.target.reset();
    renderAlarms();
    pushStateToServer();
  });
}

// ==================== REST TIMER (60-90s) ====================
function startRestTimer(seconds) {
  getAudioContext(); // Unlock browser audio on user click
  stopRestTimer();
  restSecondsLeft = seconds;
  const pill = document.getElementById("restTimerPill");
  const stopBtn = document.getElementById("stopRestBtn");
  pill.classList.add("running");
  stopBtn.style.display = "inline-block";
  updateRestDisplay();

  restInterval = setInterval(() => {
    restSecondsLeft--;
    updateRestDisplay();
    if (restSecondsLeft <= 0) {
      stopRestTimer();
      playTimerCompleteAlert();
      showBrowserNotification("Rest Complete! 💪", "Time for your next set!");
    }
  }, 1000);
}

function stopRestTimer() {
  if (restInterval) {
    clearInterval(restInterval);
    restInterval = null;
  }
  document.getElementById("restTimerPill").classList.remove("running");
  document.getElementById("stopRestBtn").style.display = "none";
  document.getElementById("restTimerDisplay").textContent = "01:00";
}

function updateRestDisplay() {
  const mins = String(Math.floor(restSecondsLeft / 60)).padStart(2, "0");
  const secs = String(restSecondsLeft % 60).padStart(2, "0");
  document.getElementById("restTimerDisplay").textContent = `${mins}:${secs}`;
}

// ==================== ALARMS & WEB AUDIO ====================
function renderAlarms() {
  const listEl = document.getElementById("alarmList");
  listEl.innerHTML = state.alarms
    .map(
      (alm) => `
      <div class="alarm-item">
        <div>
          <div>
            <span class="alarm-time-big">${formatTime12(alm.time)}</span>
            <span class="alarm-cat-badge">${escapeHTML(alm.category)}</span>
          </div>
          <div class="meal-macros">${escapeHTML(alm.label)}</div>
        </div>
        <div style="display:flex; align-items:center; gap:10px;">
          <label class="switch" aria-label="Toggle alarm ${escapeHTML(alm.label)}">
            <input type="checkbox" ${alm.enabled ? "checked" : ""} onchange="toggleAlarm('${alm.id}')" />
            <span class="slider"></span>
          </label>
          <button type="button" class="btn-icon-del" onclick="deleteAlarm('${alm.id}')" title="Delete alarm">🗑️</button>
        </div>
      </div>`
    )
    .join("");

  updateNextAlarmTag();
  renderDashboard();
}

function toggleAlarm(id) {
  state.alarms = state.alarms.map((a) =>
    a.id === id ? { ...a, enabled: !a.enabled } : a
  );
  saveJSON(STORAGE_KEYS.ALARMS, state.alarms);
  renderAlarms();
  pushStateToServer();
}

function deleteAlarm(id) {
  state.alarms = state.alarms.filter((a) => a.id !== id);
  saveJSON(STORAGE_KEYS.ALARMS, state.alarms);
  renderAlarms();
  pushStateToServer();
}

function formatTime12(time24) {
  return time24;
}

function updateNextAlarmTag() {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const enabled = state.alarms.filter((a) => a.enabled);
  if (!enabled.length) {
    document.getElementById("nextAlarmTag").textContent = "No active alarm";
    return;
  }

  let next = enabled.find((a) => {
    const [h, m] = a.time.split(":").map(Number);
    return h * 60 + m > nowMin;
  });
  if (!next) next = enabled[0];

  document.getElementById("nextAlarmTag").textContent = `Next: ${formatTime12(next.time)}`;
}

function startClockAndAlarmLoop() {
  const tick = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const ss = String(now.getSeconds()).padStart(2, "0");
    const current24 = `${hh}:${mm}`;

    document.getElementById("liveClock").textContent = `${hh}:${mm}:${ss}`;

    if (current24 !== lastTriggeredMinute) {
      const matching = state.alarms.find((a) => a.enabled && a.time === current24);
      if (matching) {
        lastTriggeredMinute = current24;
        triggerAlarmModal(matching);
      }
      updateNextAlarmTag();
    }
  };

  tick();
  setInterval(tick, 1000);
}

function triggerAlarmModal(alarm) {
  activeAlarm = alarm;
  document.getElementById("alarmModalCategory").textContent = `${alarm.category.toUpperCase()} REMINDER`;
  document.getElementById("alarmModalTitle").textContent = alarm.label;
  document.getElementById("alarmModalTime").textContent = formatTime12(alarm.time);
  document.getElementById("alarmModal").classList.add("open");

  playBeepSequence(4);
  if (alarmLoopInterval) clearInterval(alarmLoopInterval);
  alarmLoopInterval = setInterval(() => playBeepSequence(4), 1800);

  showBrowserNotification(`⏰ ${alarm.category} Reminder`, `${alarm.label} (${formatTime12(alarm.time)})`);
}

function dismissActiveAlarm() {
  document.getElementById("alarmModal").classList.remove("open");
  if (alarmLoopInterval) {
    clearInterval(alarmLoopInterval);
    alarmLoopInterval = null;
  }
  activeAlarm = null;
}

function snoozeActiveAlarm() {
  if (!activeAlarm) return;
  const snoozeDate = new Date(Date.now() + 5 * 60000);
  const hh = String(snoozeDate.getHours()).padStart(2, "0");
  const mm = String(snoozeDate.getMinutes()).padStart(2, "0");
  const label = activeAlarm.label + " (Snoozed)";
  const category = activeAlarm.category;

  dismissActiveAlarm();
  state.alarms.push({
    id: "alm-snooze-" + Date.now(),
    time: `${hh}:${mm}`,
    label,
    category,
    enabled: true
  });
  saveJSON(STORAGE_KEYS.ALARMS, state.alarms);
  renderAlarms();
}

function getAudioContext() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function playBeepSequence(count = 4) {
  const ctx = getAudioContext();
  if (!ctx) return;

  for (let i = 0; i < count; i++) {
    const start = ctx.currentTime + i * 0.26;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = "square";
    osc2.type = "sawtooth";
    osc1.frequency.setValueAtTime(987.77, start);
    osc1.frequency.setValueAtTime(1318.51, start + 0.11);
    osc2.frequency.setValueAtTime(493.88, start);
    osc2.frequency.setValueAtTime(659.25, start + 0.11);

    gain.gain.setValueAtTime(0.85, start);
    gain.gain.exponentialRampToValueAtTime(0.01, start + 0.23);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + 0.24);
    osc2.stop(start + 0.24);
  }
}

function playTimerCompleteAlert() {
  const ctx = getAudioContext();
  if (!ctx) return;

  // Ring loudly for ~5 seconds (4 cycles × 1.25s)
  const notes = [1046.5, 1318.51, 1567.98, 2093.0];
  for (let cycle = 0; cycle < 4; cycle++) {
    const cycleOffset = cycle * 1.25;
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + cycleOffset + idx * 0.22;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "square";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.85, start);
      gain.gain.exponentialRampToValueAtTime(0.01, start + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.21);
    });
  }
}

function testAlarmSound() {
  playBeepSequence(3);
}

function requestNotificationPermission() {
  if (!("Notification" in window)) {
    alert("Browser notifications are not supported in this browser.");
    return;
  }
  Notification.requestPermission().then((perm) => {
    const btn = document.getElementById("notifPermBtn");
    if (perm === "granted") {
      btn.textContent = "🔔 Notifications Enabled";
      showBrowserNotification("Gym & Diet Alarms Ready! 💪", "You will receive reminders for your daily routine.");
    } else {
      btn.textContent = "🔕 Notifications Blocked";
    }
  });
}

function initHeroMotion() {
  const hero = document.getElementById("hero");
  const cards = document.querySelectorAll(".glass-float-card");
  const arcs = document.querySelectorAll(".ribbon-arc");
  if (!hero || !cards.length) return;

  let rafId = null;

  hero.addEventListener("mousemove", (e) => {
    if (window.innerWidth <= 768) return;
    if (rafId) cancelAnimationFrame(rafId);

    rafId = requestAnimationFrame(() => {
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      cards.forEach((card, idx) => {
        const baseTilt = idx === 0 ? -1.2 : 0.4;
        const depth = idx === 0 ? 18 : 26;
        const rx = (-y * 10).toFixed(2);
        const ry = (x * 12).toFixed(2);
        const tx = (x * depth).toFixed(1);
        const ty = (y * depth).toFixed(1);
        card.style.transform = `perspective(1000px) rotate(${baseTilt}deg) rotateX(${rx}deg) rotateY(${ry}deg) translate3d(${tx}px, ${ty}px, 0)`;
      });

      arcs.forEach((arc, idx) => {
        const factor = idx === 0 ? 22 : -18;
        arc.style.transform = `translate3d(${(x * factor).toFixed(1)}px, ${(y * factor).toFixed(1)}px, 0)`;
      });
    });
  });

  hero.addEventListener("mouseleave", () => {
    cards.forEach((card) => {
      card.style.transform = "";
    });
    arcs.forEach((arc) => {
      arc.style.transform = "";
    });
  });

  // Smooth 3D cursor-follow motion on Fitness Tip cards
  document.querySelectorAll(".tip-card").forEach((tipCard) => {
    tipCard.addEventListener("mousemove", (e) => {
      if (window.innerWidth <= 768) return;
      const r = tipCard.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tipCard.style.transform = `perspective(700px) translateY(-4px) rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg)`;
    });
    tipCard.addEventListener("mouseleave", () => {
      tipCard.style.transform = "";
    });
  });
}

function showBrowserNotification(title, body) {
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(title, { body });
  }
}

// ==================== ANALYTICS DASHBOARD ====================
function renderDashboard() {
  const wStat = document.getElementById("dashWorkoutStat");
  if (!wStat) return;

  // 1. Workout KPI
  const allEx = WORKOUT_DAYS.flatMap((d) => d.exercises);
  const doneEx = allEx.filter((ex) => state.completedExercises[ex.id]).length;
  const wPct = allEx.length ? Math.round((doneEx / allEx.length) * 100) : 0;
  wStat.textContent = `${doneEx} / ${allEx.length}`;
  document.getElementById("dashWorkoutBar").style.width = `${wPct}%`;
  document.getElementById("dashWorkoutPct").textContent = `${wPct}% weekly target`;

  // 2. Diet KPI (7 days * 4 meals = 28)
  const mealKeys = ["breakfast", "snacks", "preWorkout", "dinner"];
  const totalMeals = WEEKLY_DIET_PLAN.length * mealKeys.length;
  let doneMeals = 0;
  WEEKLY_DIET_PLAN.forEach((d) => {
    mealKeys.forEach((k) => {
      if (state.dietChecks[`${d.id}-${k}`]) doneMeals++;
    });
  });
  const dPct = totalMeals ? Math.round((doneMeals / totalMeals) * 100) : 0;
  document.getElementById("dashDietStat").textContent = `${doneMeals} / ${totalMeals}`;
  document.getElementById("dashDietBar").style.width = `${dPct}%`;
  document.getElementById("dashDietPct").textContent = `${dPct}% meals tracked`;

  // 3. Hydration KPI
  const waterPct = Math.min(100, Math.round((state.waterMl / 3000) * 100));
  document.getElementById("dashWaterStat").textContent = `${state.waterMl} ml`;
  document.getElementById("dashWaterBar").style.width = `${waterPct}%`;
  document.getElementById("dashWaterPct").textContent = `${waterPct}% of 3,000 ml goal`;

  // 4. Alarms KPI
  const activeAlarms = state.alarms.filter((a) => a.enabled);
  document.getElementById("dashAlarmStat").textContent = `${activeAlarms.length}`;
  document.getElementById("dashNextAlarm").textContent = document.getElementById("nextAlarmTag").textContent;

  // 5. 7-Day Consistency Matrix
  document.getElementById("dashWeekGrid").innerHTML = WORKOUT_DAYS.map((dayObj) => {
    const exTotal = dayObj.exercises.length;
    const exDone = dayObj.exercises.filter((ex) => state.completedExercises[ex.id]).length;
    const exPct = exTotal ? Math.round((exDone / exTotal) * 100) : 0;

    const mealDone = mealKeys.filter((k) => state.dietChecks[`${dayObj.id}-${k}`]).length;
    const mealPct = Math.round((mealDone / mealKeys.length) * 100);

    return `
    <div class="dash-day-col">
      <div class="dash-day-name">${dayObj.day.slice(0, 3)}</div>
      <div class="dash-bar-row">
        <div class="dash-bar-label"><span>Workout</span><strong>${exDone}/${exTotal}</strong></div>
        <div class="mini-progress-track" style="margin-top:2px;">
          <div class="mini-progress-fill" style="width:${exPct}%"></div>
        </div>
      </div>
      <div class="dash-bar-row">
        <div class="dash-bar-label"><span>Diet</span><strong>${mealDone}/4</strong></div>
        <div class="mini-progress-track" style="margin-top:2px;">
          <div class="mini-progress-fill" style="width:${mealPct}%"></div>
        </div>
      </div>
    </div>`;
  }).join("");

  syncTodayToMonthlyHistory();
  renderMonthlyDashboard();
}

function getTodayDateKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function syncTodayToMonthlyHistory() {
  const todayId = DAY_IDS[new Date().getDay()];
  const dayWorkout = WORKOUT_DAYS.find((d) => d.id === todayId) || WORKOUT_DAYS[0];
  const exTotal = dayWorkout.exercises.length;
  const exDone = dayWorkout.exercises.filter((ex) => state.completedExercises[ex.id]).length;
  const workoutPct = exTotal ? Math.round((exDone / exTotal) * 100) : 0;

  const mealKeys = ["breakfast", "snacks", "preWorkout", "dinner"];
  const mealDone = mealKeys.filter((k) => state.dietChecks[`${todayId}-${k}`]).length;
  const dietPct = Math.round((mealDone / mealKeys.length) * 100);
  const waterPct = Math.min(100, Math.round((state.waterMl / 3000) * 100));
  const overallPct = Math.round((workoutPct + dietPct + waterPct) / 3);

  state.monthlyHistory[getTodayDateKey()] = {
    workoutPct,
    dietPct,
    waterMl: state.waterMl,
    overallPct
  };
  saveJSON(STORAGE_KEYS.MONTHLY_HISTORY, state.monthlyHistory);
}

function changeMonth(delta) {
  state.viewMonth += delta;
  if (state.viewMonth < 0) {
    state.viewMonth = 11;
    state.viewYear--;
  } else if (state.viewMonth > 11) {
    state.viewMonth = 0;
    state.viewYear++;
  }
  renderMonthlyDashboard();
}

function renderMonthlyDashboard() {
  const titleEl = document.getElementById("monthlyTitle");
  const gridEl = document.getElementById("monthCalendarGrid");
  if (!titleEl || !gridEl) return;

  const year = state.viewYear;
  const month = state.viewMonth;
  const monthName = new Date(year, month, 1).toLocaleString("en-US", { month: "long", year: "numeric" });
  titleEl.textContent = monthName;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayJs = new Date(year, month, 1).getDay(); // 0=Sun..6=Sat
  const startOffset = (firstDayJs + 6) % 7; // Convert to Mon=0..Sun=6
  const todayKey = getTodayDateKey();

  let cellsHTML = "";
  for (let i = 0; i < startOffset; i++) {
    cellsHTML += `<div class="month-day-cell empty"></div>`;
  }

  let activeDays = 0;
  let totalPctSum = 0;
  let currentStreak = 0;
  let bestStreak = 0;

  for (let day = 1; day <= daysInMonth; day++) {
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const entry = state.monthlyHistory[key];
    const pct = entry ? entry.overallPct : 0;

    if (entry && pct > 0) {
      activeDays++;
      totalPctSum += pct;
      currentStreak++;
      if (currentStreak > bestStreak) bestStreak = currentStreak;
    } else {
      currentStreak = 0;
    }

    let levelClass = "";
    if (pct >= 75) levelClass = "level-3";
    else if (pct >= 35) levelClass = "level-2";
    else if (pct > 0) levelClass = "level-1";

    const isToday = key === todayKey ? "today" : "";
    cellsHTML += `
      <button type="button" class="month-day-cell ${levelClass} ${isToday}" onclick="showMonthDayDetail('${key}')">
        <span class="m-day-num">${day}</span>
        <span class="m-day-pct">${pct > 0 ? pct + "%" : "—"}</span>
      </button>`;
  }

  gridEl.innerHTML = cellsHTML;
  document.getElementById("monthActiveDays").textContent = `${activeDays} / ${daysInMonth}`;
  document.getElementById("monthAvgPct").textContent = activeDays ? `${Math.round(totalPctSum / activeDays)}%` : "0%";
  document.getElementById("monthStreak").textContent = `${bestStreak} ${bestStreak === 1 ? "day" : "days"}`;
}

function showMonthDayDetail(dateKey) {
  const detailEl = document.getElementById("monthDayDetail");
  const entry = state.monthlyHistory[dateKey];
  if (!entry) {
    detailEl.textContent = `${dateKey}: No activity logged yet.`;
    return;
  }
  detailEl.textContent = `${dateKey} — Workout: ${entry.workoutPct}% · Diet: ${entry.dietPct}% · Water: ${entry.waterMl} ml · Overall: ${entry.overallPct}%`;
}
