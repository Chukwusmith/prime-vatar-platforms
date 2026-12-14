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

let registrationInProgress = false;

// DISPLAY MESSAGES
function showMessage(text) {
  if (message) {
    message.textContent = text;
  }
}

// GET INPUT VALUE SAFELY
function getValue(id) {
  return document.getElementById(id)?.value?.trim() || "";
}

// SHOW LANDING PAGE
function showWelcomePage() {
  if (welcomeSection) welcomeSection.hidden = false;
  if (authChoiceSection) authChoiceSection.hidden = true;
  if (loginSection) loginSection.hidden = true;
  if (dashboardSection) dashboardSection.hidden = true;
  showMessage("");
}

// SHOW REGISTER / LOGIN CHOICES
function showAuthChoices() {
  if (welcomeSection) welcomeSection.hidden = true;
  if (authChoiceSection) authChoiceSection.hidden = false;
  if (loginSection) loginSection.hidden = true;
  if (dashboardSection) dashboardSection.hidden = true;
}

// SHOW LOGIN FORM
function showLoginForm() {
  if (welcomeSection) welcomeSection.hidden = true;
  if (authChoiceSection) authChoiceSection.hidden = true;
  if (loginSection) loginSection.hidden = false;
  if (dashboardSection) dashboardSection.hidden = true;

  if (loginForm) loginForm.hidden = false;
  if (registerForm) registerForm.hidden = true;

  showLoginButton?.classList.add("active");
  showRegisterButton?.classList.remove("active");

  showMessage("");
}

// SHOW REGISTRATION FORM
function showRegisterForm() {
  if (welcomeSection) welcomeSection.hidden = true;
  if (authChoiceSection) authChoiceSection.hidden = true;
  if (loginSection) loginSection.hidden = false;
  if (dashboardSection) dashboardSection.hidden = true;

  if (loginForm) loginForm.hidden = true;
  if (registerForm) registerForm.hidden = false;

  showRegisterButton?.classList.add("active");
  showLoginButton?.classList.remove("active");

  showMessage("");
}

// COVER IMAGE AND PAGE NAVIGATION
joinNowButton?.addEventListener("click", showAuthChoices);

chooseRegisterButton?.addEventListener("click", showRegisterForm);
chooseLoginButton?.addEventListener("click", showLoginForm);
backToWelcomeButton?.addEventListener("click", showWelcomePage);

// ACCOUNT TYPE VALIDATION
function updateGameUsernameRequirement() {
  if (!accountTypeInput || !gameUsernameInput) return;

  const accountType = accountTypeInput.value;

  gameUsernameInput.required =
    accountType === "lagos-life" || accountType === "both";

  if (accountType === "real-life") {
    gameUsernameInput.value = "";
    gameUsernameInput.placeholder = "Not required for Real Life accounts";
  } else {
    gameUsernameInput.placeholder = "Example: AlexLife";
  }
}

accountTypeInput?.addEventListener(
  "change",
  updateGameUsernameRequirement
);

// SHOW OR HIDE PASSWORD
document.querySelectorAll(".password-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const targetId = button.dataset.target;
    const passwordInput = document.getElementById(targetId);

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
  const profile = await getUserProfile(user.uid);

  if (!profile) {
    await logoutUser();

    showWelcomePage();

    return;
  }

  const greeting = document.getElementById("userGreeting");

  if (greeting) {
    greeting.textContent =
      `Welcome, ${profile.fullName}! Your PRIME VATAR username is ${profile.websiteUsername}.`;
  }

  if (welcomeSection) welcomeSection.hidden = true;
  if (authChoiceSection) authChoiceSection.hidden = true;
  if (loginSection) loginSection.hidden = true;
  if (dashboardSection) dashboardSection.hidden = false;
}

// FORM NAVIGATION
showLoginButton?.addEventListener("click", showLoginForm);
showRegisterButton?.addEventListener("click", showRegisterForm);

loginRegisterLink?.addEventListener("click", (event) => {
  event.preventDefault();
  showRegisterForm();
});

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
    if (error.code === "auth/invalid-email") {
      showMessage("Please enter a valid email address.");
    } else if (error.code === "auth/too-many-requests") {
      showMessage("Too many attempts. Please try again later.");
    } else {
      showMessage("Unable to send the reset email. Please try again.");
    }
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
    updateGameUsernameRequirement();

    await displayDashboard(user);

  } catch (error) {
    showMessage(
      error.message || "Registration failed. Please try again."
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
  const password = document.getElementById("loginPassword")?.value || "";

  try {
    await loginUser(email, password);
    loginForm.reset();

  } catch (error) {
    showMessage(
      error.message || "Login failed. Please check your details."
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
  } catch (error) {
    showMessage("Logout failed. Please try again.");
  } finally {
    logoutButton.disabled = false;
  }
});

// FIREBASE AUTHENTICATION STATE
onAuthStateChanged(auth, async (user) => {
  if (registrationInProgress) return;

  if (!user) {
    showWelcomePage();
    return;
  }

  try {
    await displayDashboard(user);
  } catch (error) {
    showMessage("Unable to load your dashboard. Please try again.");
  }
});

// INITIAL PAGE SETUP
updateGameUsernameRequirement();
