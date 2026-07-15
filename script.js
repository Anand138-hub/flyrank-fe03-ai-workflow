const form = document.getElementById("settings-form");
const statusMsg = document.getElementById("form-status");

const fields = {
  fullName: {
    input: document.getElementById("fullName"),
    error: document.getElementById("fullName-error"),
    validate(value) {
      if (!value.trim()) {
        return "Full name is required.";
      }
      if (value.trim().length < 3) {
        return "Full name must be at least 3 characters.";
      }
      return "";
    },
  },
  email: {
    input: document.getElementById("email"),
    error: document.getElementById("email-error"),
    validate(value) {
      if (!value.trim()) {
        return "Email address is required.";
      }
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(value.trim())) {
        return "Please enter a valid email address.";
      }
      return "";
    },
  },
};

function applyTheme(theme) {
  const resolved =
    theme === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : theme;

  document.documentElement.setAttribute("data-theme", resolved);
}

function showFieldError(fieldConfig, message) {
  fieldConfig.input.classList.toggle("invalid", Boolean(message));
  fieldConfig.input.setAttribute("aria-invalid", message ? "true" : "false");
  fieldConfig.error.textContent = message;
}

function clearStatus() {
  statusMsg.textContent = "";
  statusMsg.className = "status-msg";
}

function showStatus(message, type) {
  statusMsg.textContent = message;
  statusMsg.className = `status-msg ${type}`;
}

function validateField(fieldConfig) {
  const message = fieldConfig.validate(fieldConfig.input.value);
  showFieldError(fieldConfig, message);
  return !message;
}

function validateForm() {
  let isValid = true;

  Object.values(fields).forEach((fieldConfig) => {
    if (!validateField(fieldConfig)) {
      isValid = false;
    }
  });

  return isValid;
}

function clearAllErrors() {
  Object.values(fields).forEach((fieldConfig) => {
    showFieldError(fieldConfig, "");
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearStatus();

  if (!validateForm()) {
    showStatus("Please fix the errors above before saving.", "error");
    const firstInvalid = form.querySelector(".invalid");
    if (firstInvalid) {
      firstInvalid.focus();
    }
    return;
  }

  const formData = new FormData(form);
  const settings = {
    fullName: formData.get("fullName").trim(),
    email: formData.get("email").trim(),
    theme: formData.get("theme"),
    emailNotifications: formData.get("emailNotifications") === "on",
  };

  applyTheme(settings.theme);
  showStatus("Settings saved successfully!", "success");
});

Object.values(fields).forEach((fieldConfig) => {
  fieldConfig.input.addEventListener("blur", () => {
    validateField(fieldConfig);
  });

  fieldConfig.input.addEventListener("input", () => {
    if (fieldConfig.input.classList.contains("invalid")) {
      validateField(fieldConfig);
    }
    clearStatus();
  });
});

form.addEventListener("change", (event) => {
  if (event.target.name === "theme") {
    applyTheme(event.target.value);
  }
});

window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", () => {
    const selectedTheme = form.elements.theme.value;
    if (selectedTheme === "system") {
      applyTheme("system");
    }
  });

applyTheme("light");
