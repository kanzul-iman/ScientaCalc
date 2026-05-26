/**
 * ScientaCalc — Main JavaScript
 * Handles all UI interactions, API calls, keyboard support,
 * memory, history, theme toggle, unit converter, and more.
 */

"use strict";

/* ════════════════════════════════════════════════════════════
   STATE
════════════════════════════════════════════════════════════ */
const State = {
  expression:  "",          // Current expression string
  result:      "0",         // Current displayed result
  memory:      0,           // Memory register
  lastAnswer:  "0",         // ANS button value
  soundEnabled: true,       // Sound toggle
  theme:       "dark",      // Current theme
  angleMode:   "deg",       // "deg" or "rad" for trigonometry
  waitingForOperand: false, // After = is pressed
};

/* ════════════════════════════════════════════════════════════
   DOM REFERENCES
════════════════════════════════════════════════════════════ */
const DOM = {
  displayExpr:    () => document.getElementById("display-expression"),
  displayResult:  () => document.getElementById("display-result"),
  displayPreview: () => document.getElementById("display-preview"),
  memIndicator:   () => document.getElementById("memory-indicator"),
  factText:       () => document.getElementById("fact-text"),
  sidebarHistory: () => document.getElementById("sidebar-history"),
  fullHistory:    () => document.getElementById("full-history-list"),
  toast:          () => document.getElementById("toast"),
  typingText:     () => document.getElementById("typing-text"),
};

/* ════════════════════════════════════════════════════════════
   AUDIO ENGINE (Web Audio API — no external files needed)
════════════════════════════════════════════════════════════ */
let audioCtx = null;

function initAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}

function playClick(type = "click") {
  if (!State.soundEnabled) return;
  try {
    initAudio();
    const osc  = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const presets = {
      click:    { freq: 880, type: "sine",  duration: 0.04, gain: 0.07 },
      op:       { freq: 660, type: "sine",  duration: 0.06, gain: 0.08 },
      equals:   { freq: 1046, type: "sine", duration: 0.12, gain: 0.1  },
      error:    { freq: 220, type: "sawtooth", duration: 0.15, gain: 0.05 },
      clear:    { freq: 440, type: "square", duration: 0.06, gain: 0.04 },
    };

    const p = presets[type] || presets.click;
    osc.type      = p.type;
    osc.frequency.setValueAtTime(p.freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(p.gain, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + p.duration);
    osc.start();
    osc.stop(audioCtx.currentTime + p.duration);
  } catch (_) {
    // Silently fail if audio isn't supported
  }
}

/* ════════════════════════════════════════════════════════════
   LOADING SCREEN + TYPING ANIMATION
════════════════════════════════════════════════════════════ */
function runLoadingAnimation() {
  const text   = "ScientaCalc";
  const el     = DOM.typingText();
  let   index  = 0;

  const interval = setInterval(() => {
    if (el && index <= text.length) {
      el.textContent = text.slice(0, index);
      index++;
    } else {
      clearInterval(interval);
      setTimeout(hideLoader, 600);
    }
  }, 90);
}

function hideLoader() {
  const loader = document.getElementById("loading-screen");
  const app    = document.getElementById("app");
  if (loader) {
    loader.classList.add("fade-out");
    setTimeout(() => {
      loader.style.display = "none";
      app.classList.remove("hidden");
      requestAnimationFrame(syncLayoutMetrics);
    }, 500);
  }
}

/* ════════════════════════════════════════════════════════════
   TOAST NOTIFICATIONS
════════════════════════════════════════════════════════════ */
let toastTimer = null;

function showToast(message, type = "info", duration = 2400) {
  const toast = DOM.toast();
  if (!toast) return;

  toast.textContent = message;
  toast.className   = `toast ${type}`;

  // Force reflow then show
  void toast.offsetWidth;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, duration);
}

/* ════════════════════════════════════════════════════════════
   DISPLAY UPDATES
════════════════════════════════════════════════════════════ */
function updateDisplay() {
  const exprEl    = DOM.displayExpr();
  const resultEl  = DOM.displayResult();
  const previewEl = DOM.displayPreview();
  const memEl     = DOM.memIndicator();

  if (exprEl)    exprEl.textContent    = State.expression;
  if (resultEl)  resultEl.textContent  = State.result;
  if (previewEl) previewEl.textContent = "";
  if (memEl)     memEl.textContent     = `M: ${formatNumber(State.memory)}`;

  // Remove error styling
  if (resultEl)  resultEl.classList.remove("error");
}

function showError(message) {
  const resultEl = DOM.displayResult();
  if (resultEl) {
    resultEl.textContent = message;
    resultEl.classList.add("error");
  }
  playClick("error");
}

function formatNumber(n) {
  if (n === null || n === undefined) return "0";
  if (typeof n === "number") {
    if (Number.isInteger(n) && Math.abs(n) < 1e15) return n.toLocaleString();
    return parseFloat(n.toPrecision(10)).toString();
  }
  return String(n);
}

/* ════════════════════════════════════════════════════════════
   RIPPLE EFFECT
════════════════════════════════════════════════════════════ */
function createRipple(event, element) {
  const ripple = document.createElement("span");
  const rect   = element.getBoundingClientRect();
  const size   = Math.max(rect.width, rect.height);
  const x      = event.clientX - rect.left - size / 2;
  const y      = event.clientY - rect.top  - size / 2;

  ripple.style.cssText = `
    width:${size}px; height:${size}px;
    left:${x}px;     top:${y}px;
  `;
  ripple.className = "ripple";
  element.appendChild(ripple);
  ripple.addEventListener("animationend", () => ripple.remove());
}

/* ════════════════════════════════════════════════════════════
   CORE CALCULATOR LOGIC
════════════════════════════════════════════════════════════ */
function appendToExpression(value) {
  if (State.waitingForOperand) {
    // After =, start fresh unless it's an operator
    if (!["+", "-", "×", "÷", "*", "/", "**", "%"].includes(value)) {
      State.expression = "";
    }
    State.waitingForOperand = false;
  }
  State.expression += value;
  updateDisplay();
  triggerPreview();
}

function appendDigit(val) {
  appendToExpression(val);
}

function appendOperator(op) {
  // Map display operators to math operators
  const opMap = { "×": "*", "÷": "/", "−": "-" };
  const actual = opMap[op] || op;
  appendToExpression(actual);
  playClick("op");
}

function appendFunction(funcStr) {
  // funcStr comes as "sin(" etc.
  // Wrap degrees: replace sin( with sin(radians-equiv handled server-side
  appendToExpression(funcStr);
  playClick("op");
}

function insertConstant(val) {
  appendToExpression(val);
  playClick("click");
}

function handleBracket() {
  // Smart bracket: count open parens, auto-close if needed
  const open  = (State.expression.match(/\(/g) || []).length;
  const close = (State.expression.match(/\)/g) || []).length;

  if (open > close && State.expression.length > 0) {
    appendToExpression(")");
  } else {
    appendToExpression("(");
  }
}

function backspace() {
  State.expression = State.expression.slice(0, -1);
  updateDisplay();
  triggerPreview();
  playClick("clear");
}

function clearAll() {
  State.expression       = "";
  State.result           = "0";
  State.waitingForOperand = false;
  updateDisplay();
  playClick("clear");
}

function toggleSign() {
  if (State.expression && !isNaN(parseFloat(State.expression))) {
    const n = parseFloat(State.expression) * -1;
    State.expression = String(n);
    updateDisplay();
  }
}

function useAns() {
  appendToExpression(State.lastAnswer);
}

/* ────── Preview (live result as you type) ──────────────────── */
let previewTimer = null;

function triggerPreview() {
  clearTimeout(previewTimer);
  if (!State.expression) {
    const previewEl = DOM.displayPreview();
    if (previewEl) previewEl.textContent = "";
    return;
  }
  previewTimer = setTimeout(async () => {
    if (State.expression.length < 2) return;
    try {
      const data = await apiCalculate(State.expression);
      const previewEl = DOM.displayPreview();
      if (previewEl && data.error === null) {
        previewEl.textContent = `= ${data.result}`;
      } else if (previewEl) {
        previewEl.textContent = "";
      }
    } catch (_) {}
  }, 400);
}

/* ════════════════════════════════════════════════════════════
   API CALLS
════════════════════════════════════════════════════════════ */
async function apiCalculate(expression) {
  const response = await fetch("/api/calculate", {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({
      expression,
      angle_mode: State.angleMode,
    }),
  });
  return response.json();
}

async function evaluate() {
  if (!State.expression.trim()) return;

  try {
    playClick("equals");
    const data = await apiCalculate(State.expression);

    if (data.error) {
      showError(data.error);
      refreshHistory();
      return;
    }

    State.result           = data.result;
    State.lastAnswer       = data.result;
    State.waitingForOperand = true;

    const exprEl    = DOM.displayExpr();
    const resultEl  = DOM.displayResult();
    const previewEl = DOM.displayPreview();

    if (exprEl)    exprEl.textContent    = `${State.expression} =`;
    if (resultEl)  resultEl.textContent  = State.result;
    if (previewEl) previewEl.textContent = "";
    if (resultEl)  resultEl.classList.remove("error");

    refreshHistory();

  } catch (err) {
    showError("Server error");
    console.error("Evaluate error:", err);
  }
}

/* ════════════════════════════════════════════════════════════
   MEMORY FUNCTIONS
════════════════════════════════════════════════════════════ */
function handleMemory(action) {
  const current = parseFloat(State.result) || 0;

  switch (action) {
    case "mc":
      State.memory = 0;
      showToast("Memory cleared", "info");
      break;
    case "mr":
      State.expression += String(State.memory);
      updateDisplay();
      break;
    case "m+":
      State.memory += current;
      showToast(`M+ → ${formatNumber(State.memory)}`, "success");
      break;
    case "m-":
      State.memory -= current;
      showToast(`M− → ${formatNumber(State.memory)}`, "info");
      break;
  }

  const memEl = DOM.memIndicator();
  if (memEl) memEl.textContent = `M: ${formatNumber(State.memory)}`;
  playClick("click");
}

/* ════════════════════════════════════════════════════════════
   CUBE ROOT (inline JS since it's a transform)
════════════════════════════════════════════════════════════ */
function cubertOfCurrent() {
  const expr = State.expression.trim();
  const fallback = State.lastAnswer || "0";

  if (!expr) {
    appendToExpression(`(${fallback})**(1/3)`);
    playClick("op");
    return;
  }

  const match = expr.match(/(\([^()]*\)|[\d.]+)\s*$/);
  if (match) {
    State.expression = expr.slice(0, match.index) + `(${match[1]})**(1/3)`;
    State.waitingForOperand = false;
    updateDisplay();
    triggerPreview();
  } else {
    appendToExpression(`(${expr})**(1/3)`);
  }
  playClick("op");
}

/* ════════════════════════════════════════════════════════════
   HISTORY
════════════════════════════════════════════════════════════ */
async function refreshHistory() {
  try {
    const res  = await fetch("/api/history");
    const data = await res.json();
    renderSidebarHistory(data.history);
    renderFullHistory(data.history);
  } catch (_) {}
}

function renderSidebarHistory(history) {
  const el = DOM.sidebarHistory();
  if (!el) return;

  if (!history || history.length === 0) {
    el.innerHTML = `<div class="empty-state"><span>∅</span><p>No calculations yet</p></div>`;
    return;
  }

  // Render newest first (slice + reverse)
  const items = [...history].reverse().slice(0, 20);
  el.innerHTML = items.map(entry => `
    <div class="history-item ${entry.error ? "error-entry" : ""}"
         onclick="reuseHistoryItem(${JSON.stringify(entry.expression).replace(/'/g, "&#39;")})">
      <div class="h-expr">${escapeHtml(entry.expression)}</div>
      <div class="h-result">${escapeHtml(entry.result)}</div>
    </div>
  `).join("");
}

function renderFullHistory(history) {
  const el = DOM.fullHistory();
  if (!el) return;

  if (!history || history.length === 0) {
    el.innerHTML = `<div class="empty-state large"><span>📋</span><p>Your calculation history will appear here</p></div>`;
    return;
  }

  const items = [...history].reverse();
  el.innerHTML = items.map((entry, i) => `
    <div class="full-history-item">
      <div>
        <div class="fh-expr">${escapeHtml(entry.expression)}</div>
      </div>
      <div class="fh-result ${entry.error ? "error" : ""}">${escapeHtml(entry.result)}</div>
    </div>
  `).join("");
}

function reuseHistoryItem(expression) {
  State.expression = expression;
  State.waitingForOperand = false;
  updateDisplay();
  showToast("Expression loaded", "success");
}

async function clearHistory() {
  await fetch("/api/history/clear", { method: "POST" });
  refreshHistory();
  showToast("History cleared", "info");
}

/* ════════════════════════════════════════════════════════════
   COPY RESULT
════════════════════════════════════════════════════════════ */
function copyResult() {
  const text = State.result;
  if (!text || text === "0") return;

  navigator.clipboard.writeText(text).then(() => {
    showToast(`Copied: ${text}`, "success");
  }).catch(() => {
    // Fallback for older browsers
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    showToast(`Copied: ${text}`, "success");
  });
}

/* ════════════════════════════════════════════════════════════
   MATH FACT
════════════════════════════════════════════════════════════ */
async function fetchMathFact() {
  try {
    const res  = await fetch("/api/math-fact");
    const data = await res.json();
    const el   = DOM.factText();
    if (el) {
      el.style.opacity = "0";
      setTimeout(() => {
        el.textContent = data.fact;
        el.style.transition = "opacity 0.4s";
        el.style.opacity    = "1";
      }, 200);
    }
  } catch (_) {}
}

/* ════════════════════════════════════════════════════════════
   THEME TOGGLE
════════════════════════════════════════════════════════════ */
function toggleTheme() {
  State.theme = State.theme === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", State.theme);

  const btn = document.getElementById("theme-toggle");
  if (btn) btn.textContent = State.theme === "dark" ? "🌙" : "☀️";

  // Persist preference
  localStorage.setItem("scientacalc-theme", State.theme);
  showToast(`${State.theme === "dark" ? "Dark" : "Light"} theme activated`, "info");
}

function loadSavedTheme() {
  const saved = localStorage.getItem("scientacalc-theme");
  if (saved && (saved === "dark" || saved === "light")) {
    State.theme = saved;
    document.documentElement.setAttribute("data-theme", saved);
    const btn = document.getElementById("theme-toggle");
    if (btn) btn.textContent = saved === "dark" ? "🌙" : "☀️";
  }
}

/* ════════════════════════════════════════════════════════════
   SOUND TOGGLE
════════════════════════════════════════════════════════════ */
function toggleSound() {
  State.soundEnabled = !State.soundEnabled;
  const btn = document.getElementById("sound-toggle");
  if (btn) btn.textContent = State.soundEnabled ? "🔊" : "🔇";
  showToast(State.soundEnabled ? "Sound on" : "Sound off", "info");
}

/* ════════════════════════════════════════════════════════════
   PANEL NAVIGATION
════════════════════════════════════════════════════════════ */
function setCalcViewClass(isCalcPanel) {
  document.body.classList.toggle("calc-view", isCalcPanel);
}

/** Keep --header-h / --footer-h in sync when nav wraps or footer stacks (mobile/tablet). */
function syncLayoutMetrics() {
  const header = document.querySelector(".app-header");
  const footer = document.querySelector(".app-footer");
  if (header) {
    document.documentElement.style.setProperty(
      "--header-h",
      `${Math.ceil(header.getBoundingClientRect().height)}px`
    );
  }
  if (footer) {
    document.documentElement.style.setProperty(
      "--footer-h",
      `${Math.ceil(footer.getBoundingClientRect().height)}px`
    );
  }
}

function initResponsiveLayout() {
  syncLayoutMetrics();
  let resizeTimer;
  const onLayoutChange = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(syncLayoutMetrics, 120);
  };
  window.addEventListener("resize", onLayoutChange, { passive: true });
  window.addEventListener("orientationchange", onLayoutChange, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", onLayoutChange, { passive: true });
  }
}

function toggleAngleMode() {
  State.angleMode = State.angleMode === "deg" ? "rad" : "deg";
  const badge = document.getElementById("mode-badge");
  if (badge) badge.textContent = State.angleMode.toUpperCase();
  localStorage.setItem("scientacalc-angle", State.angleMode);
  showToast(`${State.angleMode.toUpperCase()} angle mode`, "info");
  triggerPreview();
}

function loadAngleMode() {
  const saved = localStorage.getItem("scientacalc-angle");
  if (saved === "deg" || saved === "rad") {
    State.angleMode = saved;
    const badge = document.getElementById("mode-badge");
    if (badge) badge.textContent = saved.toUpperCase();
  }
}

function switchPanel(panelId) {
  document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));

  const panel = document.getElementById(`panel-${panelId}`);
  const btn   = document.querySelector(`[data-panel="${panelId}"]`);

  if (panel) panel.classList.add("active");
  if (btn)   btn.classList.add("active");

  setCalcViewClass(panelId === "calculator");
  requestAnimationFrame(syncLayoutMetrics);

  if (panelId === "history") refreshHistory();
  if (panelId === "stats")   refreshStats();
  if (panelId === "converter") loadConverterCategories();
  if (panelId === "about")   fetchMathFact();
}

/* ════════════════════════════════════════════════════════════
   STATS
════════════════════════════════════════════════════════════ */
async function refreshStats() {
  try {
    const res  = await fetch("/api/stats");
    const data = await res.json();

    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val !== null && val !== undefined ? val : "—";
    };

    set("stat-total",   data.total_calculations);
    set("stat-success", data.successful);
    set("stat-errors",  data.errors);
    set("stat-avg",     data.avg_result !== 0 ? data.avg_result : "—");
    set("stat-max",     data.max_result);
    set("stat-min",     data.min_result);
  } catch (_) {}
}

/* ════════════════════════════════════════════════════════════
   UNIT CONVERTER
════════════════════════════════════════════════════════════ */
const CONV_CATEGORY_META = {
  Length:      { icon: "📏", hue: "cyan" },
  Weight:      { icon: "⚖️", hue: "pink" },
  Temperature: { icon: "🌡️", hue: "coral" },
  Volume:      { icon: "🧪", hue: "blue" },
  Area:        { icon: "◻", hue: "violet" },
  Speed:       { icon: "🚀", hue: "orange" },
  Time:        { icon: "⏱", hue: "gold" },
  Data:        { icon: "💾", hue: "indigo" },
  Energy:      { icon: "⚡", hue: "lime" },
  Pressure:    { icon: "🎈", hue: "teal" },
  Force:       { icon: "💪", hue: "green" },
  Power:       { icon: "🔌", hue: "mint" },
  Angle:       { icon: "📐", hue: "rose" },
};

let converterUnitsCache = null;

async function loadConverterCategories() {
  try {
    const res   = await fetch("/api/unit-categories");
    const units = await res.json();
    converterUnitsCache = units;
    buildCategoryGrid(units);
    populateConverterUnits(units);
  } catch (_) {}
}

function buildCategoryGrid(units) {
  const grid = document.getElementById("conv-category-grid");
  const sel  = document.getElementById("conv-category");
  if (!grid || !sel) return;

  const categories = Object.keys(units);
  const current    = sel.value && categories.includes(sel.value) ? sel.value : categories[0];

  sel.innerHTML = categories.map(c => `<option value="${c}">${c}</option>`).join("");
  sel.value = current;

  grid.innerHTML = categories.map(cat => {
    const meta = CONV_CATEGORY_META[cat] || { icon: "⇄", hue: "cyan" };
    const active = cat === current ? " active" : "";
    return `<button type="button" class="conv-cat-btn${active}" data-category="${cat}" data-hue="${meta.hue}" role="tab" aria-selected="${cat === current}">
      <span class="cat-icon">${meta.icon}</span>
      <span class="cat-name">${cat}</span>
    </button>`;
  }).join("");

  grid.querySelectorAll(".conv-cat-btn").forEach(btn => {
    btn.addEventListener("click", () => selectConverterCategory(btn.dataset.category));
  });
}

function selectConverterCategory(category) {
  const sel = document.getElementById("conv-category");
  if (sel) sel.value = category;

  document.querySelectorAll(".conv-cat-btn").forEach(btn => {
    const on = btn.dataset.category === category;
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-selected", on ? "true" : "false");
  });

  if (converterUnitsCache) populateConverterUnits(converterUnitsCache);
  doConvert();
}

function populateConverterUnits(units) {
  const category = document.getElementById("conv-category")?.value || "Length";
  const fromSel  = document.getElementById("conv-from");
  const toSel    = document.getElementById("conv-to");

  if (!fromSel || !toSel || !units[category]) return;

  const options = units[category];
  const prevFrom = fromSel.value;
  const prevTo   = toSel.value;

  const makeOptions = (selected) =>
    options.map(u => `<option value="${u}" ${u === selected ? "selected" : ""}>${u}</option>`).join("");

  const fromDefault = options.includes(prevFrom) ? prevFrom : options[0];
  const toDefault   = options.includes(prevTo) && prevTo !== fromDefault
    ? prevTo
    : options.find(u => u !== fromDefault) || options[0];

  fromSel.innerHTML = makeOptions(fromDefault);
  toSel.innerHTML   = makeOptions(toDefault);

  const labelEl = document.getElementById("conv-unit-label");
  if (labelEl) labelEl.textContent = toSel.value;
}

function animateConvResult() {
  const box = document.getElementById("conv-result-box");
  if (!box) return;
  box.classList.remove("result-updated");
  void box.offsetWidth;
  box.classList.add("result-updated");
}

async function doConvert() {
  const value    = parseFloat(document.getElementById("conv-value")?.value || 0);
  const fromUnit = document.getElementById("conv-from")?.value;
  const toUnit   = document.getElementById("conv-to")?.value;
  const category = document.getElementById("conv-category")?.value;

  if (!fromUnit || !toUnit || isNaN(value)) {
    showToast("Please fill all fields", "error");
    return;
  }

  try {
    const res  = await fetch("/api/convert", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ value, from: fromUnit, to: toUnit, category }),
    });
    const data = await res.json();

    const resultEl = document.getElementById("conv-result");
    const labelEl  = document.getElementById("conv-unit-label");

    if (data.error) {
      if (resultEl) resultEl.textContent = "Error";
      showToast(data.error, "error");
    } else {
      if (resultEl) resultEl.textContent = data.result;
      if (labelEl)  labelEl.textContent  = toUnit;
      animateConvResult();
    }
  } catch (_) {
    showToast("Conversion failed", "error");
  }
}

function swapUnits() {
  const fromSel = document.getElementById("conv-from");
  const toSel   = document.getElementById("conv-to");
  if (fromSel && toSel) {
    const tmp        = fromSel.value;
    fromSel.value    = toSel.value;
    toSel.value      = tmp;
    playClick("click");
    doConvert();
  }
}

/* ════════════════════════════════════════════════════════════
   KEYBOARD SUPPORT
════════════════════════════════════════════════════════════ */
const KEY_MAP = {
  "0": () => appendDigit("0"),
  "1": () => appendDigit("1"),
  "2": () => appendDigit("2"),
  "3": () => appendDigit("3"),
  "4": () => appendDigit("4"),
  "5": () => appendDigit("5"),
  "6": () => appendDigit("6"),
  "7": () => appendDigit("7"),
  "8": () => appendDigit("8"),
  "9": () => appendDigit("9"),
  ".": () => appendDigit("."),
  "+": () => appendOperator("+"),
  "-": () => appendOperator("-"),
  "*": () => appendOperator("*"),
  "/": () => { appendOperator("/"); },
  "%": () => appendOperator("%"),
  "^": () => appendOperator("**"),
  "(": () => appendToExpression("("),
  ")": () => appendToExpression(")"),
  "Enter":     () => evaluate(),
  "=":         () => evaluate(),
  "Backspace": () => backspace(),
  "Delete":    () => clearAll(),
  "Escape":    () => clearAll(),
};

document.addEventListener("keydown", (e) => {
  // Don't intercept if typing in an input
  if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;

  // Block default for calculator keys
  const calcKeys = new Set(["Enter", "Backspace", "Delete", "Escape", "/", "*"]);
  if (calcKeys.has(e.key)) e.preventDefault();

  const handler = KEY_MAP[e.key];
  if (handler) {
    handler();
    playClick("click");
  }
});

/* ════════════════════════════════════════════════════════════
   BUTTON CLICK HANDLER (event delegation)
════════════════════════════════════════════════════════════ */
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".calc-btn");
  if (!btn) return;

  // Ripple
  createRipple(e, btn);

  const action = btn.dataset.action;
  const val    = btn.dataset.val;

  switch (action) {
    case "digit":    appendDigit(val);       playClick("click");  break;
    case "op":
      if (val === "(") handleBracket();
      else appendOperator(val);
      break;
    case "func":     appendFunction(val);                         break;
    case "const":    insertConstant(val);    playClick("click");  break;
    case "equals":   evaluate();                                  break;
    case "clear":    clearAll();             playClick("clear");  break;
    case "backspace":backspace();                                 break;
    case "sign":     toggleSign();                                break;
    case "ans":      useAns();               playClick("click");  break;
    case "cbrt":     cubertOfCurrent();      playClick("op");     break;
    case "mc": case "mr": case "m+": case "m-":
      handleMemory(action);
      break;
  }
});

/* ════════════════════════════════════════════════════════════
   UTILITY
════════════════════════════════════════════════════════════ */
function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* ════════════════════════════════════════════════════════════
   INIT — Wire up all static buttons and events
════════════════════════════════════════════════════════════ */
function init() {
  loadSavedTheme();
  loadAngleMode();
  setCalcViewClass(true);
  initResponsiveLayout();

  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => switchPanel(btn.dataset.panel));
  });

  document.getElementById("theme-toggle")?.addEventListener("click", toggleTheme);
  document.getElementById("sound-toggle")?.addEventListener("click", toggleSound);
  document.getElementById("copy-btn")?.addEventListener("click", copyResult);
  document.getElementById("mode-badge")?.addEventListener("click", toggleAngleMode);

  document.getElementById("new-fact-btn")?.addEventListener("click", fetchMathFact);

  document.getElementById("clear-history-btn")?.addEventListener("click", clearHistory);

  // Stats refresh
  document.getElementById("refresh-stats")?.addEventListener("click", refreshStats);

  // Unit Converter
  document.getElementById("conv-calculate-btn")?.addEventListener("click", doConvert);
  document.getElementById("swap-units")?.addEventListener("click", swapUnits);
  document.getElementById("conv-from")?.addEventListener("change", () => {
    const labelEl = document.getElementById("conv-unit-label");
    const toSel   = document.getElementById("conv-to");
    if (labelEl && toSel) labelEl.textContent = toSel.value;
    doConvert();
  });
  document.getElementById("conv-to")?.addEventListener("change", () => {
    const labelEl = document.getElementById("conv-unit-label");
    const toSel   = document.getElementById("conv-to");
    if (labelEl && toSel) labelEl.textContent = toSel.value;
    doConvert();
  });

  // Keyboard hint close
  document.getElementById("close-kbd-hint")?.addEventListener("click", () => {
    const hint = document.getElementById("kbd-hint");
    if (hint) hint.classList.add("hidden");
    localStorage.setItem("kbd-hint-dismissed", "1");
  });

  // Auto-dismiss hint if previously closed
  if (localStorage.getItem("kbd-hint-dismissed")) {
    const hint = document.getElementById("kbd-hint");
    if (hint) hint.classList.add("hidden");
  }

  // Live converter: auto-convert on value change
  document.getElementById("conv-value")?.addEventListener("input", () => {
    clearTimeout(window._convTimer);
    window._convTimer = setTimeout(doConvert, 500);
  });

  // Initial history load
  refreshHistory();

  // Converter categories
  loadConverterCategories();
}

/* ════════════════════════════════════════════════════════════
   BOOT
════════════════════════════════════════════════════════════ */
document.addEventListener("DOMContentLoaded", () => {
  runLoadingAnimation();
  init();
});
