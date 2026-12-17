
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

const loginSection = document.getElementById("authSection");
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

// FRIENDLY ERROR MESSAGES
function friendlyError(error, fallback) {
  const errorMessage = String(error?.message || "");

  const technicalError =
    errorMessage.startsWith("Firebase:") ||
    errorMessage.includes("auth/") ||
    errorMessage.includes("Missing or insufficient permissions") ||
    errorMessage.includes("PERMISSION_DENIED");

  return technicalError || !errorMessage
    ? fallback
    : errorMessage;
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

// HIDE ALL MAIN SECTIONS
function hideMainSections() {
  if (welcomeSection) welcomeSection.hidden = true;
  if (authChoiceSection) authChoiceSection.hidden = true;
  if (loginSection) loginSection.hidden = true;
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

// SHOW REGISTER / LOGIN CHOICES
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

  if (loginSection) {
    loginSection.hidden = false;
  }

  if (loginForm) loginForm.hidden = false;
  if (registerForm) registerForm.hidden = true;

  showLoginButton?.classList.add("active");
  showRegisterButton?.classList.remove("active");

  showMessage("");
}

// SHOW REGISTRATION FORM
function showRegisterForm() {
  hideMainSections();

  if (loginSection) {
    loginSection.hidden = false;
  }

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

// SHOW OR HIDE PASSWORD
document.querySelectorAll(".password-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const passwordInput = document.getElementById(
      button.dataset.target
    );

    if (!passwordInput) return;

    const isHidden = passwordInput.type === "password";

    passwordInput.type = isHidden ? "text" : "password";
    button.textContent = isHidden ? "Hide" : "Show";

    button.setAttribute(
      "aria-label",
      isHidden ? "Hide password" : "Show password"
    );
  });
});

// DISPLAY DASHBOARD
async function displayDashboard(user) {
  if (dashboardLoading) return;

  dashboardLoading = true;

  try {
    const profile = await getUserProfile(user.uid);

    if (!profile) {
      await logoutUser();
      showWelcomePage();
      showMessage("Your account profile could not be found. Please log in again.");
      return;
    }

    const allowedTypes = [
      "lagos-life",
      "real-life",
      "both"
    ];

    if (!allowedTypes.includes(profile.accountType)) {
      await logoutUser();
      showWelcomePage();
      showMessage("We couldn't verify your account type. Please contact support.");
      return;
    }

    // APPLY ACCOUNT COLOUR THEME
    document.body.dataset.accountType = profile.accountType;

    // PERSONALISE DASHBOARD GREETING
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
  forgotPasswordButton.textContent = "Sending reset email...";

  showMessage("");

  try {
    await resetUserPassword(email);

    showMessage(
      "If an account matches that email, a password reset email will be sent. Check your inbox and spam folder."
    );

  } catch (error) {
    showMessage(
      friendlyError(error, "Unable to send the reset email. Please try again.")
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
      friendlyError(error, "Registration failed. Please try again.")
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
      friendlyError(error, "Login failed. Please check your details.")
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
    showMessage("Logout failed. Please try again.");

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
    hideMainSections();

    if (loginSection) {
      loginSection.hidden = false;
    }

    if (loginForm) loginForm.hidden = false;
    if (registerForm) registerForm.hidden = true;

    showMessage(
      friendlyError(error, "Unable to load your dashboard. Please try again.")
    );
  }
});

// INITIAL PAGE SETUP
updateAccountTypeRequirements();
y again.");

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
    hideMainSections();

    if (loginSection) {
      loginSection.hidden = false;
    }

    if (loginForm) loginForm.hidden = false;
    if (registerForm) registerForm.hidden = true;

    showMessage(
      friendlyError(error, "Unable to load your dashboard. Please try again.")
    );
  }
});

// INITIAL PAGE SETUP
updateAccountTypeRequirements();
ease try again.");
  }
});

// INITIAL PAGE SETUP
updateAccountTypeRequirements();
  
