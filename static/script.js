/* ─────────────────────────────────────────
   OIBSIP — PassForge  |  script.js
───────────────────────────────────────── */

"use strict";

/* ── DOM REFS ── */
const slider       = document.getElementById("length-slider");
const lenDisplay   = document.getElementById("length-display");
const chkUpper     = document.getElementById("uppercase");
const chkLower     = document.getElementById("lowercase");
const chkNumbers   = document.getElementById("numbers");
const chkSymbols   = document.getElementById("symbols");
const generateBtn  = document.getElementById("generate-btn");
const btnLabel     = document.getElementById("btn-label");
const clearBtn     = document.getElementById("clear-btn");
const regenBtn     = document.getElementById("regen-btn");
const pwDisplay    = document.getElementById("password-display");
const copyBtn      = document.getElementById("copy-btn");
const copyIcon     = document.getElementById("copy-icon");
const checkIcon    = document.getElementById("check-icon");
const strengthFill = document.getElementById("strength-fill");
const strengthText = document.getElementById("strength-text");
const errorMsg     = document.getElementById("error-msg");
const historySection = document.getElementById("history-section");
const historyList  = document.getElementById("history-list");
const clearHistBtn = document.getElementById("clear-history-btn");
const heroOutput   = document.getElementById("hero-output");

/* ── STATE ── */
let passwordHistory = [];
const MAX_HISTORY   = 5;

/* ── SLIDER ── */
function updateSlider() {
  lenDisplay.textContent = slider.value;
  const pct = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;
  slider.style.background =
    `linear-gradient(90deg, #6366f1 ${pct}%, rgba(255,255,255,0.06) ${pct}%)`;
}
slider.addEventListener("input", updateSlider);
updateSlider(); // init

/* ── HERO DEMO ANIMATION ── */
const demoPasswords = [
  "K#9mP@xL2&vQ", "7r!Tz^mNw$eP",
  "Xq8@Jb#2Ys&L", "p$4Wn!Gk7@cR",
  "Bv#9Qx!3Lm@Z"
];
let demoIdx = 0;
function cycleDemoPassword() {
  demoIdx = (demoIdx + 1) % demoPasswords.length;
  heroOutput.style.opacity = "0";
  setTimeout(() => {
    heroOutput.textContent = demoPasswords[demoIdx];
    heroOutput.style.opacity = "1";
  }, 300);
}
heroOutput.style.transition = "opacity 0.3s";
setInterval(cycleDemoPassword, 2500);

/* ── SHOW ERROR ── */
function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.classList.add("visible");
}
function clearError() {
  errorMsg.classList.remove("visible");
  errorMsg.textContent = "";
}

/* ── SET STRENGTH ── */
const STRENGTH_MAP = {
  "Weak":        { cls: "weak",        label: "Weak 🔴"        },
  "Medium":      { cls: "medium",      label: "Medium 🟡"      },
  "Strong":      { cls: "strong",      label: "Strong 🟢"      },
  "Very Strong": { cls: "very-strong", label: "Very Strong ✨" },
};
function setStrength(level) {
  const map = STRENGTH_MAP[level] || {};
  strengthFill.className = "strength-fill " + (map.cls || "");
  strengthText.className = "strength-value " + (map.cls || "");
  strengthText.textContent = map.label || "—";
}
function resetStrength() {
  strengthFill.className = "strength-fill";
  strengthFill.style.width = "0";
  strengthText.className = "strength-value";
  strengthText.textContent = "—";
}

/* ── COPY TO CLIPBOARD ── */
async function copyPassword(pw) {
  if (!pw) return;
  try {
    await navigator.clipboard.writeText(pw);
    copyIcon.style.display = "none";
    checkIcon.style.display = "block";
    copyBtn.style.color = "var(--green)";
    copyBtn.style.borderColor = "rgba(52,211,153,0.4)";
    copyBtn.style.background = "rgba(52,211,153,0.08)";
    setTimeout(() => {
      copyIcon.style.display = "block";
      checkIcon.style.display = "none";
      copyBtn.style.color = "";
      copyBtn.style.borderColor = "";
      copyBtn.style.background = "";
    }, 2000);
  } catch {
    // fallback
    const ta = document.createElement("textarea");
    ta.value = pw;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }
}

/* ── ADD TO HISTORY ── */
function addToHistory(pw) {
  if (passwordHistory.includes(pw)) return;
  passwordHistory.unshift(pw);
  if (passwordHistory.length > MAX_HISTORY) passwordHistory.pop();
  renderHistory();
}

function renderHistory() {
  if (passwordHistory.length === 0) {
    historySection.style.display = "none";
    return;
  }
  historySection.style.display = "block";
  historyList.innerHTML = "";
  passwordHistory.forEach((pw) => {
    const item = document.createElement("div");
    item.className = "history-item";
    const pwSpan = document.createElement("span");
    pwSpan.className = "hist-pw";
    pwSpan.textContent = pw;
    const copyPwBtn = document.createElement("button");
    copyPwBtn.className = "hist-copy";
    copyPwBtn.textContent = "Copy";
    copyPwBtn.addEventListener("click", () => copyPassword(pw));
    item.appendChild(pwSpan);
    item.appendChild(copyPwBtn);
    historyList.appendChild(item);
  });
}

/* ── GENERATE ── */
async function generate() {
  clearError();

  const uppercase = chkUpper.checked;
  const lowercase = chkLower.checked;
  const numbers   = chkNumbers.checked;
  const symbols   = chkSymbols.checked;

  if (!uppercase && !lowercase && !numbers && !symbols) {
    showError("Please select at least one character type to generate a password.");
    return;
  }

  // Loading state
  generateBtn.disabled = true;
  regenBtn.disabled    = true;
  btnLabel.innerHTML   = '<span class="spinner"></span> Generating…';

  try {
    const res = await fetch("/generate-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        length:    parseInt(slider.value, 10),
        uppercase, lowercase, numbers, symbols,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      showError(data.error || "Something went wrong. Please try again.");
      return;
    }

    const pw = data.password;

    // Display password
    pwDisplay.innerHTML = "";
    pwDisplay.classList.add("has-password");
    const pwNode = document.createTextNode(pw);
    pwDisplay.appendChild(pwNode);

    // Animate each character appearing
    let charIdx = 0;
    const chars = pw.split("");
    pwDisplay.textContent = "";
    function typeNext() {
      if (charIdx < chars.length) {
        pwDisplay.textContent += chars[charIdx++];
        setTimeout(typeNext, 12);
      }
    }
    typeNext();

    // Strength
    setStrength(data.strength);

    // Enable copy/regen
    copyBtn.disabled = false;
    regenBtn.disabled = false;

    // Copy handler
    copyBtn.onclick = () => copyPassword(pw);

    // History
    addToHistory(pw);

    // Store for regen
    generateBtn.dataset.lastPw = pw;

  } catch (err) {
    showError("Connection error. Make sure the Flask server is running.");
    resetStrength();
  } finally {
    generateBtn.disabled = false;
    btnLabel.textContent = "Generate";
    regenBtn.disabled = (pwDisplay.textContent.trim() === "");
  }
}

/* ── CLEAR ── */
function clearOutput() {
  pwDisplay.innerHTML = '<span class="placeholder-text">Your password will appear here...</span>';
  pwDisplay.classList.remove("has-password");
  resetStrength();
  copyBtn.disabled = true;
  regenBtn.disabled = true;
  clearError();
}

/* ── CLEAR HISTORY ── */
clearHistBtn.addEventListener("click", () => {
  passwordHistory = [];
  renderHistory();
});

/* ── EVENT LISTENERS ── */
generateBtn.addEventListener("click", generate);
regenBtn.addEventListener("click", generate);
clearBtn.addEventListener("click", clearOutput);

// Keyboard shortcut: Ctrl+Enter / Cmd+Enter
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    generate();
  }
});

// Checkbox visual highlight when active
[chkUpper, chkLower, chkNumbers, chkSymbols].forEach((chk) => {
  const label = chk.closest(".check-item");
  function applyActive() {
    if (chk.checked) {
      label.style.borderColor = "rgba(99,102,241,0.45)";
      label.style.background  = "rgba(99,102,241,0.07)";
    } else {
      label.style.borderColor = "";
      label.style.background  = "";
    }
  }
  chk.addEventListener("change", applyActive);
  applyActive(); // init
});
