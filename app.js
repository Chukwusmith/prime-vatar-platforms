
import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import { auth } from "./firebase.js";

import {
  registerUser,
  loginUser,
  logoutUser,
  resetUserPassword
} from "./auth.js";

import { getUserProfile } from "./firestore.js";

// PAGE ELEMENTS
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const authSection = document.getElementById("authSection");
const dashboardSection = document.getElementById("dashboardSection");
const welcomeSection = document.getElementById("welcomeSection");
const authChoiceSection = document.getElementById("authChoiceSection");

const message = document.getElementById("message");

const joinNowButton = document.getElementById("joinNowButton");
const chooseRegisterButton = document.getElementById("chooseRegisterButton");
const chooseLoginButton = document.getElementById("chooseLoginButton");
const backToWelcomeButton = document.getElementById("backToWelcomeButton");

const showLoginButton = document.getElementById("showLogin");
const showRegisterButton = document.getElementById("showRegister");

const loginButton = document.getElementById("loginButton");
const registerButton = document.getElementById("registerButton");

const logoutButton = document.getElementById("logoutButton");
const forgotPasswordButton = document.getElementById("forgotPasswordButton");
const loginRegisterLink = document.getElementById("loginRegisterLink");

const accountTypeInput = document.getElementById("accountType");
const gameUsernameInput = document.getElementById("gameUsername");
const fullNameInput = document.getElementById("fullName");

let registrationInProgress = false;
let dashboardLoading = false;

// ERROR HANDLING
function friendlyError(error, fallback) {
  console.error("PRIME VATAR diagnostic:", error);

  if (
    error instanceof Error &&
    !error.code &&
    error.message
  ) {
    return error.message;
  }

  return fallback;
}

// DISPLAY MESSAGES
function showMessage(text) {
  if (message) {
    message.textContent = text;
  }
}

// GET INPUT VALUE
function getValue(id) {
  return document.getElementById(id)?.value?.trim() || "";
}

// CLEAR ACCOUNT THEME
function clearAccountTheme() {
  document.body.removeAttribute("data-account-type");
}

// HIDE MAIN SECTIONS
function hideMainSections() {
  if (welcomeSection) welcomeSection.hidden = true;
  if (authChoiceSection) authChoiceSection.hidden = true;
  if (authSection) authSection.hidden = true;
  if (dashboardSection) dashboardSection.hidden = true;
}

// SHOW LANDING PAGE
function showWelcomePage() {
  clearAccountTheme();
  hideMainSections();

  if (welcomeSection) {
    welcomeSection.hidden = false;
  }

  showMessage("");
}

// SHOW AUTHENTICATION CHOICES
function showAuthChoices() {
  hideMainSections();

  if (authChoiceSection) {
    authChoiceSection.hidden = false;
  }

  showMessage("");
}

// SHOW LOGIN FORM
function showLoginForm() {
  hideMainSections();

  if (authSection) authSection.hidden = false;
  if (loginForm) loginForm.hidden = false;
  if (registerForm) registerForm.hidden = true;

  showLoginButton?.classList.add("active");
  showRegisterButton?.classList.remove("active");

  showMessage("");
}

// SHOW REGISTRATION FORM
function showRegisterForm() {
  hideMainSections();

  if (authSection) authSection.hidden = false;
  if (loginForm) loginForm.hidden = true;
  if (registerForm) registerForm.hidden = false;

  showRegisterButton?.classList.add("active");
  showLoginButton?.classList.remove("active");

  updateAccountTypeRequirements();
  showMessage("");
}

// PAGE NAVIGATION
joinNowButton?.addEventListener("click", showAuthChoices);

chooseRegisterButton?.addEventListener("click", showRegisterForm);

chooseLoginButton?.addEventListener("click", showLoginForm);

backToWelcomeButton?.addEventListener("click", showWelcomePage);

showLoginButton?.addEventListener("click", showLoginForm);

showRegisterButton?.addEventListener("click", showRegisterForm);

loginRegisterLink?.addEventListener("click", (event) => {
  event.preventDefault();
  showRegisterForm();
});

// ACCOUNT TYPE REQUIREMENTS
function updateAccountTypeRequirements() {
  if (!accountTypeInput) return;

  const accountType = accountTypeInput.value;

  const needsGameUsername =
    accountType === "lagos-life" || accountType === "both";

  const needsFullName =
    accountType === "lagos-life" || accountType === "both";

  if (gameUsernameInput) {
    gameUsernameInput.required = needsGameUsername;

    gameUsernameInput.placeholder = needsGameUsername
      ? "Example: AlexLife"
      : "Not required for Real Life accounts";
  }

  if (fullNameInput) {
    fullNameInput.required = needsFullName;
  }

  const fullNameField = document.getElementById("fullNameField");

  if (fullNameField) {
    fullNameField.hidden = !needsFullName;
  }
}

accountTypeInput?.addEventListener(
  "change",
  updateAccountTypeRequirements
);

// PASSWORD VISIBILITY
document.querySelectorAll(".password-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const passwordInput = document.getElementById(
      button.dataset.target
    );

    if (!passwordInput) return;

    const showPassword = passwordInput.type === "password";

    passwordInput.type = showPassword ? "text" : "password";
    button.textContent = showPassword ? "Hide" : "Show";

    button.setAttribute(
      "aria-label",
      showPassword ? "Hide password" : "Show password"
    );
  });
});

// DISPLAY DASHBOARD
async function displayDashboard(user) {
  if (!user || dashboardLoading) return;

  dashboardLoading = true;

  try {
    const profile = await getUserProfile(user.uid);

    if (!profile) {
      throw new Error(
        "Your account profile could not be found. Please contact support."
      );
    }

    const allowedTypes = [
      "lagos-life",
      "real-life",
      "both"
    ];

    if (!allowedTypes.includes(profile.accountType)) {
      throw new Error(
        "Your account information could not be verified. Please contact support."
      );
    }

    document.body.dataset.accountType = profile.accountType;

    const greeting = document.getElementById("userGreeting");

    if (greeting) {
      const displayName =
        profile.accountType === "real-life"
          ? profile.websiteUsername
          : profile.fullName || profile.websiteUsername;

      greeting.textContent =
        `Welcome, ${displayName}! Your PRIME VATAR username is ${profile.websiteUsername}.`;
    }

    hideMainSections();

    if (dashboardSection) {
      dashboardSection.hidden = false;
    }

    showMessage("");

  } finally {
    dashboardLoading = false;
  }
}

// FORGOT PASSWORD
forgotPasswordButton?.addEventListener("click", async () => {
  const email = getValue("loginEmail");

  if (!email) {
    showMessage("Please enter your email address first.");
    document.getElementById("loginEmail")?.focus();
    return;
  }

  forgotPasswordButton.disabled = true;
  forgotPasswordButton.textContent = "Sending...";

  showMessage("");

  try {
    await resetUserPassword(email);

    showMessage(
      "If an account matches that email, a reset email will be sent. Check your inbox and spam folder."
    );

  } catch (error) {
    showMessage(
      friendlyError(
        error,
        "Unable to send the reset email. Please try again."
      )
    );

  } finally {
    forgotPasswordButton.disabled = false;
    forgotPasswordButton.textContent = "Forgot Password?";
  }
});

// REGISTRATION
registerForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!registerButton || registrationInProgress) return;

  registrationInProgress = true;
  registerButton.disabled = true;
  registerButton.textContent = "Creating account...";

  showMessage("");

  const policyCheckbox = document.getElementById("acceptedPolicies");

  const data = {
    fullName: getValue("fullName"),
    websiteUsername: getValue("websiteUsername"),
    gameUsername: getValue("gameUsername"),
    phone: getValue("phone"),
    email: getValue("registerEmail"),
    password: document.getElementById("registerPassword")?.value || "",
    confirmPassword: document.getElementById("confirmPassword")?.value || "",
    accountType: getValue("accountType"),
    acceptedPolicies: policyCheckbox?.checked === true
  };

  try {
    const user = await registerUser(data);

    registerForm.reset();
    updateAccountTypeRequirements();

    await displayDashboard(user);

  } catch (error) {
    showMessage(
      friendlyError(
        error,
        "Registration failed. Please try again."
      )
    );

  } finally {
    registrationInProgress = false;
    registerButton.disabled = false;
    registerButton.textContent = "Create Account";
  }
});

// LOGIN
loginForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!loginButton) return;

  loginButton.disabled = true;
  loginButton.textContent = "Logging in...";

  showMessage("");

  const email = getValue("loginEmail");

  const password =
    document.getElementById("loginPassword")?.value || "";

  try {
    await loginUser(email, password);

    loginForm.reset();

  } catch (error) {
    showMessage(
      friendlyError(
        error,
        "Login failed. Please check your details."
      )
    );

  } finally {
    loginButton.disabled = false;
    loginButton.textContent = "Login";
  }
});

// LOGOUT
logoutButton?.addEventListener("click", async () => {
  logoutButton.disabled = true;

  try {
    await logoutUser();

    showWelcomePage();

  } catch (error) {
    showMessage(
      friendlyError(
        error,
        "Logout failed. Please try again."
      )
    );

  } finally {
    logoutButton.disabled = false;
  }
});

// FIREBASE AUTHENTICATION STATE
onAuthStateChanged(auth, async (user) => {
  if (registrationInProgress || dashboardLoading) return;

  if (!user) {
    showWelcomePage();
    return;
  }

  try {
    await displayDashboard(user);

  } catch (error) {
    console.error("Dashboard loading diagnostic:", error);

    hideMainSections();

    if (authSection) authSection.hidden = false;
    if (loginForm) loginForm.hidden = false;
    if (registerForm) registerForm.hidden = true;

    showMessage(
      friendlyError(
        error,
        "Unable to load your dashboard. Please try again."
      )
    );
  }
});

// INITIAL PAGE SETUP
updateAccountTypeRequirements();
elcomePage();
    return;
  }

  try {
    await displayDashboard(user);

  } catch (error) {
    console.error("Dashboard loading diagnostic:", error);

    hideMainSections();

    if (authSection) authSection.hidden = false;
    if (loginForm) loginForm.hidden = false;
    if (registerForm) registerForm.hidden = true;

    showMessage(
      friendlyError(
        error,
        "Unable to load your dashboard. Please try again."
      )
    );
  }
});

// INITIAL PAGE SETUP
updateAccountTypeRequirements();
Progress || dashboardLoading) return;

  if (!user) {
    showWelcomePage();
    return;
  }

  try {
    await displayDashboard(user);

  } catch (error) {
    console.error("Dashboard loading diagnostic:", error);

    hideMainSections();

    if (authSection) authSection.hidden = false;
    if (loginForm) loginForm.hidden = false;
    if (registerForm) registerForm.hidden = true;

    showMessage(
      friendlyError(
        error,
        "Unable to load your dashboard. Please try again."
      )
    );
  }
});

// INITIAL PAGE SETUP
updateAccountTypeRequirements();
Progress || dashboardLoading) return;

  if (!user) {
    showWelcomePage();
    return;
  }

  try {
    await displayDashboard(user);

  } catch (error) {
    console.error("Dashboard loading diagnostic:", error);

    hideMainSections();

    if (authSection) authSection.hidden = false;
    if (loginForm) loginForm.hidden = false;
    if (registerForm) registerForm.hidden = true;

    showMessage(
      friendlyError(
        error,
        "Unable to load your dashboard. Please try again."
      )
    );
  }
});

// INITIAL PAGE SETUP
updateAccountTypeRequirements();
NTICATION STATE
onAuthStateChanged(auth, async (user) => {
  if (registrationInProgress || dashboardLoading) return;

  if (!user) {
    showWelcomePage();
    return;
  }

  try {
    await displayDashboard(user);

  } catch (error) {
    console.error("Dashboard loading diagnostic:", error);

    hideMainSections();

    if (loginSection) {
      loginSection.hidden = false;
    }

    if (loginForm) loginForm.hidden = false;
    if (registerForm) registerForm.hidden = true;

    showMessage(
      "Unable to load your dashboard. Please try again."
    );
  }
});

// INITIAL PAGE SETUP
updateAccountTypeRequirements();
  
