const STORAGE_KEY = "settings-form-data";

const DEFAULTS = {
  fullName: "",
  email: "",
  username: "",
  bio: "",
  notifyProduct: true,
  notifySecurity: true,
  notifyMarketing: false,
  pushComments: true,
  pushDigest: false,
  profileVisibility: "members",
  searchIndexing: "disallow",
  showOnline: true,
  analyticsSharing: false,
  theme: "light",
  fontSize: "medium",
  language: "en",
};

const form = document.getElementById("settings-form");
const saveBtn = document.getElementById("save-btn");
const resetBtn = document.getElementById("reset-btn");
const toast = document.getElementById("toast");
const sectionTitle = document.getElementById("section-title");
const sectionDescription = document.getElementById("section-description");
const bioField = document.getElementById("bio");
const bioCount = document.getElementById("bio-count");

let savedData = { ...DEFAULTS };
let isDirty = false;

function getFormData() {
  const data = { ...DEFAULTS };
  const formData = new FormData(form);

  for (const [key, value] of formData.entries()) {
    const field = form.elements[key];
    if (field && field.type === "checkbox") {
      data[key] = field.checked;
    } else {
      data[key] = value;
    }
  }

  return data;
}

function setFormData(data) {
  for (const [key, value] of Object.entries(data)) {
    const field = form.elements[key];
    if (!field) continue;

    if (field.type === "checkbox") {
      field.checked = Boolean(value);
    } else if (field.type === "radio") {
      const radio = form.querySelector(`input[name="${key}"][value="${value}"]`);
      if (radio) radio.checked = true;
    } else {
      field.value = value;
    }
  }

  updateBioCount();
  applyTheme(data.theme);
  applyFontSize(data.fontSize);
}

function applyTheme(theme) {
  const resolved =
    theme === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : theme;

  document.documentElement.setAttribute("data-theme", resolved);
}

function applyFontSize(size) {
  const scale = { small: 0.875, medium: 1, large: 1.125 };
  document.documentElement.style.setProperty("--font-scale", scale[size] || 1);
}

function showToast(message, type = "success") {
  toast.textContent = message;
  toast.className = `toast show ${type}`;

  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function setDirty(dirty) {
  isDirty = dirty;
  saveBtn.classList.toggle("unsaved", dirty);
  saveBtn.disabled = !dirty;
}

function validateField(field) {
  const errorEl = document.querySelector(`.error-msg[data-for="${field.name}"]`);
  let message = "";

  if (field.validity.valueMissing) {
    message = "This field is required.";
  } else if (field.validity.typeMismatch) {
    message = "Please enter a valid email address.";
  } else if (field.validity.tooShort) {
    message = `Must be at least ${field.minLength} characters.`;
  } else if (field.validity.patternMismatch) {
    message = "Invalid format.";
  }

  field.classList.toggle("invalid", Boolean(message));
  if (errorEl) errorEl.textContent = message;

  return !message;
}

function validateForm() {
  const requiredFields = form.querySelectorAll("[required]");
  let valid = true;

  requiredFields.forEach((field) => {
    if (!validateField(field)) valid = false;
  });

  const username = form.elements.username;
  if (username.value && !validateField(username)) valid = false;

  return valid;
}

function saveSettings() {
  if (!validateForm()) {
    showToast("Please fix the errors before saving.", "error");
    return;
  }

  const data = getFormData();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  savedData = { ...data };
  setDirty(false);
  showToast("Settings saved successfully.");
}

function resetSettings() {
  if (isDirty && !confirm("Discard unsaved changes and reset to last saved values?")) {
    return;
  }

  setFormData(savedData);
  clearValidation();
  setDirty(false);
  showToast("Settings reset to last saved values.");
}

function clearValidation() {
  form.querySelectorAll(".invalid").forEach((el) => el.classList.remove("invalid"));
  form.querySelectorAll(".error-msg").forEach((el) => (el.textContent = ""));
}

function updateBioCount() {
  bioCount.textContent = bioField.value.length;
}

function switchSection(sectionId) {
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.section === sectionId);
  });

  document.querySelectorAll(".form-section").forEach((section) => {
    section.classList.toggle("active", section.id === `section-${sectionId}`);
  });

  const activeSection = document.getElementById(`section-${sectionId}`);
  if (activeSection) {
    sectionTitle.textContent = activeSection.dataset.title;
    sectionDescription.textContent = activeSection.dataset.description;
  }
}

function loadSettings() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      savedData = { ...DEFAULTS, ...JSON.parse(stored) };
    }
  } catch {
    savedData = { ...DEFAULTS };
  }

  setFormData(savedData);
  setDirty(false);
}

document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => switchSection(btn.dataset.section));
});

form.addEventListener("input", () => setDirty(true));
form.addEventListener("change", () => setDirty(true));

form.addEventListener("input", (e) => {
  if (e.target.classList.contains("invalid")) {
    validateField(e.target);
  }

  if (e.target.name === "theme") {
    applyTheme(e.target.value);
  }

  if (e.target.name === "fontSize") {
    applyFontSize(e.target.value);
  }
});

bioField.addEventListener("input", updateBioCount);

saveBtn.addEventListener("click", saveSettings);

resetBtn.addEventListener("click", resetSettings);

form.addEventListener("submit", (e) => {
  e.preventDefault();
  saveSettings();
});

window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
  const theme = form.elements.theme?.value || savedData.theme;
  if (theme === "system") applyTheme("system");
});

window.addEventListener("beforeunload", (e) => {
  if (isDirty) {
    e.preventDefault();
    e.returnValue = "";
  }
});

loadSettings();
