const passwordInput = document.querySelector("#password");
const togglePassword = document.querySelector("#toggle-password");
const meterFill = document.querySelector("#meter-fill");
const scoreLabel = document.querySelector("#score-label");
const scoreValue = document.querySelector("#score-value");
const checksList = document.querySelector("#checks");
const suggestionsList = document.querySelector("#suggestions");
const alternatives = document.querySelector("#alternatives");
const generateButton = document.querySelector("#generate");
const savePasswordButton = document.querySelector("#save-password");
const clearHistoryButton = document.querySelector("#clear-history");

const STORAGE_KEY = "password-strength-analyzer:sha256-history";
const commonPasswords = new Set([
  "password",
  "password1",
  "123456",
  "12345678",
  "qwerty",
  "admin",
  "letmein",
  "welcome",
  "iloveyou",
  "abc123",
  "monkey",
  "dragon",
  "football",
  "baseball",
]);

const words = [
  "orbit",
  "velvet",
  "canyon",
  "signal",
  "harbor",
  "ember",
  "quartz",
  "summit",
  "matrix",
  "ripple",
  "forest",
  "anchor",
];

function hasSequentialPattern(value) {
  const lowered = value.toLowerCase();
  const sequences = ["abcdefghijklmnopqrstuvwxyz", "qwertyuiop", "asdfghjkl", "zxcvbnm", "0123456789"];
  return sequences.some((sequence) => {
    for (let index = 0; index <= sequence.length - 4; index += 1) {
      const part = sequence.slice(index, index + 4);
      if (lowered.includes(part) || lowered.includes([...part].reverse().join(""))) return true;
    }
    return false;
  });
}

function hasRepeatedRun(value) {
  return /(.)\1{2,}/.test(value);
}

function getCharacterVariety(value) {
  return [
    /[a-z]/.test(value),
    /[A-Z]/.test(value),
    /\d/.test(value),
    /[^A-Za-z0-9]/.test(value),
  ].filter(Boolean).length;
}

function analyzePassword(value) {
  const lower = value.toLowerCase();
  const uniqueChars = new Set(value).size;
  const variety = getCharacterVariety(value);
  const checks = [
    {
      label: "At least 12 characters",
      passed: value.length >= 12,
      points: value.length >= 16 ? 25 : value.length >= 12 ? 20 : Math.min(value.length, 10),
    },
    {
      label: "Mixes lowercase, uppercase, numbers, and symbols",
      passed: variety >= 3,
      points: variety * 8,
    },
    {
      label: "Avoids common passwords",
      passed: value.length > 0 && !commonPasswords.has(lower),
      points: value.length > 0 && !commonPasswords.has(lower) ? 15 : 0,
    },
    {
      label: "Avoids obvious sequences",
      passed: value.length > 0 && !hasSequentialPattern(value),
      points: value.length > 0 && !hasSequentialPattern(value) ? 12 : 0,
    },
    {
      label: "Avoids repeated characters",
      passed: value.length > 0 && !hasRepeatedRun(value),
      points: value.length > 0 && !hasRepeatedRun(value) ? 10 : 0,
    },
    {
      label: "Uses enough unique characters",
      passed: uniqueChars >= Math.min(10, value.length),
      points: uniqueChars >= Math.min(10, value.length) && value.length > 0 ? 10 : Math.min(uniqueChars, 6),
    },
  ];

  const rawScore = checks.reduce((sum, check) => sum + check.points, 0);
  const score = value.length === 0 ? 0 : Math.min(100, rawScore);
  const suggestions = buildSuggestions(value, checks, variety);

  return { checks, score, suggestions };
}

function buildSuggestions(value, checks, variety) {
  const suggestions = [];
  if (!value) return ["Enter a password to get targeted feedback."];
  if (!checks[0].passed) suggestions.push("Use 12 or more characters; 16 or more is better for important accounts.");
  if (variety < 3) suggestions.push("Add a mix of uppercase letters, lowercase letters, numbers, and symbols.");
  if (!checks[2].passed) suggestions.push("Avoid passwords found in common leaked-password lists.");
  if (!checks[3].passed) suggestions.push("Replace keyboard or alphabetic sequences with unrelated words.");
  if (!checks[4].passed) suggestions.push("Remove repeated character runs such as aaa, 111, or !!!.");
  if (!checks[5].passed) suggestions.push("Use less predictable characters instead of reusing the same few symbols.");
  if (suggestions.length === 0) suggestions.push("This password is strong. Keep it unique for this account.");
  return suggestions;
}

function getRating(score) {
  if (score >= 85) return { label: "Strong", color: "var(--ok)" };
  if (score >= 65) return { label: "Good", color: "var(--accent)" };
  if (score >= 40) return { label: "Fair", color: "var(--warn)" };
  if (score > 0) return { label: "Weak", color: "var(--danger)" };
  return { label: "Waiting", color: "var(--danger)" };
}

function render() {
  const value = passwordInput.value;
  const result = analyzePassword(value);
  const rating = getRating(result.score);

  meterFill.style.width = `${result.score}%`;
  meterFill.style.background = rating.color;
  scoreLabel.textContent = rating.label;
  scoreValue.textContent = `${result.score} / 100`;

  checksList.innerHTML = result.checks
    .map(
      (check) => `
        <li class="${check.passed ? "passed" : ""}">
          <span class="status" aria-hidden="true"></span>
          <span>${check.label}</span>
          <span class="points">${check.points} pts</span>
        </li>
      `,
    )
    .join("");

  suggestionsList.innerHTML = result.suggestions.map((suggestion) => `<li>${suggestion}</li>`).join("");
}

function randomItem(items) {
  const index = crypto.getRandomValues(new Uint32Array(1))[0] % items.length;
  return items[index];
}

function randomNumber(min, max) {
  const range = max - min + 1;
  return min + (crypto.getRandomValues(new Uint32Array(1))[0] % range);
}

function generatePassword() {
  const symbol = randomItem(["!", "#", "$", "%", "&", "*", "?", "@"]);
  const first = randomItem(words);
  let second = randomItem(words);
  while (second === first) second = randomItem(words);
  return `${capitalize(first)}-${capitalize(second)}-${randomNumber(100, 999)}${symbol}`;
}

function capitalize(value) {
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}

function renderAlternatives() {
  const generated = Array.from({ length: 3 }, generatePassword);
  alternatives.innerHTML = generated
    .map(
      (password) => `
        <div class="alternative">
          <code>${password}</code>
          <button class="copy-button" type="button" data-password="${password}">Copy</button>
        </div>
      `,
    )
    .join("");
}

async function hashPassword(value) {
  const bytes = new TextEncoder().encode(value);
  const hashBuffer = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hashBuffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function getSavedHashes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
}

function setSavedHashes(hashes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(hashes));
}

async function saveCurrentPasswordHash() {
  const value = passwordInput.value;
  if (!value) {
    alert("Enter a password before saving a hash.");
    return;
  }

  const hash = await hashPassword(value);
  const hashes = getSavedHashes();
  if (hashes.includes(hash)) {
    alert("This password matches a saved hash. Choose a different password.");
    return;
  }

  hashes.push(hash);
  setSavedHashes(hashes);
  alert("Hash saved locally for future reuse checks.");
}

async function checkReuse() {
  const value = passwordInput.value;
  if (!value) return;
  const hash = await hashPassword(value);
  if (getSavedHashes().includes(hash)) {
    suggestionsList.insertAdjacentHTML("afterbegin", "<li>This password matches a previously saved local hash.</li>");
  }
}

passwordInput.addEventListener("input", async () => {
  render();
  await checkReuse();
});

togglePassword.addEventListener("click", () => {
  const hidden = passwordInput.type === "password";
  passwordInput.type = hidden ? "text" : "password";
  togglePassword.textContent = hidden ? "Hide" : "Show";
  togglePassword.setAttribute("aria-label", hidden ? "Hide password" : "Show password");
});

generateButton.addEventListener("click", renderAlternatives);

alternatives.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-password]");
  if (!button) return;
  await navigator.clipboard.writeText(button.dataset.password);
  button.textContent = "Copied";
  setTimeout(() => {
    button.textContent = "Copy";
  }, 1200);
});

savePasswordButton.addEventListener("click", saveCurrentPasswordHash);

clearHistoryButton.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  alert("Saved password hashes cleared.");
});

render();
renderAlternatives();
