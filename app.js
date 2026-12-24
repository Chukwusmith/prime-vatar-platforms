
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

// ======================================
// PAGE ELEMENTS
// ======================================

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const authSection = document.getElementById("authSection");
const dashboardSection = document.getElementById("dashboardSection");
const welcomeSection = document.getElementById("welcomeSection");
const authChoiceSection = document.getElementById("authChoiceSection");

const message = document.getElementById("message");

const joinNowButton = document.getElementById("joinNowButton");
const joinEarnButton = document.getElementById("joinEarnButton");

const chooseRegisterButton = document.getElementById("chooseRegisterButton");
const chooseLoginButton = document.getElementById("chooseLoginButton");
const backToWelcomeButton = document.getElementById("backToWelcomeButton");
const backToChoicesButton = document.getElementById("backToChoicesButton");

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

const gameUsernameField = document.getElementById("gameUsernameField");
const fullNameField = document.getElementById("fullNameField");

const dashboardMenuButton = document.getElementById("dashboardMenuButton");
const dashboardMenuPanel = document.getElementById("dashboardMenuPanel");

const accountWelcomeTitle = document.getElementById("accountWelcomeTitle");
const accountWelcomeText = document.getElementById("accountWelcomeText");

let registrationInProgress = false;
let dashboardLoading = false;
let loginInProgress = false;


// ======================================
// ACCOUNT WELCOME MESSAGES
// ======================================

const welcomeMessages = {

  "lagos-life": {
    registration: {
      title: "WELCOME TO YOUR LAGOS LIFE EXPERIENCE! 👑",
      text: "You've just joined a space for players who love creating, designing and decorating their virtual homes. Discover beautiful in-game house inspiration, explore decoration opportunities and connect with decorators who understand your creativity. Your Lagos Life journey has a new home at PRIME VATAR. Create it. Decorate it. Make it yours!"
    },

    login: {
      title: "WELCOME BACK, LAGOS LIFE STAR! 👑",
      text: "Your virtual home journey continues! Come back to discover fresh house inspiration, explore decoration opportunities and keep creating the Lagos Life home you've always imagined. There's always something new to make your virtual world more exciting. Your PRIME VATAR experience continues!"
    }
  },

  "real-life": {
    registration: {
      title: "WELCOME TO PRIME VATAR REAL LIFE! 🏡",
      text: "Your dream home deserves a PRIME beginning! You've joined a space where you can explore custom house designs, professional house plans, architectural blueprints, building layouts, interior and exterior decoration, and PRIME LIGHTON designer lighting products. Whether you're planning to build from scratch or redesign your home, let's turn your ideas into a vision. Plan it. Design it. Build your vision!"
    },

    login: {
      title: "WELCOME BACK, HOME DESIGNER! 🏡",
      text: "Your real-world home journey continues! Explore house planning ideas, architectural designs, decoration inspiration and PRIME LIGHTON designer lighting products. Whatever stage your home project is at, PRIME VATAR is here to help you move your vision forward. Let's make your next idea a PRIME one!"
    }
  },

  "both": {
    registration: {
      title: "WELCOME TO THE COMPLETE PRIME VATAR EXPERIENCE! 👑",
      text: "Why choose one world when you can enjoy both? You've joined a community where your Lagos Life creativity meets your real-world home ambitions. Explore virtual house inspiration and decoration opportunities while discovering real-life house plans, architectural designs, decoration services and PRIME LIGHTON products. Two worlds. One account. Endless possibilities. Your complete PRIME journey starts now!"
    },

    login: {
      title: "WELCOME BACK TO BOTH WORLDS! 👑",
      text: "Your PRIME VATAR experience is waiting! Continue exploring your Lagos Life creativity and your real-world house projects, all from one account. Discover inspiration, explore design opportunities and keep bringing your ideas to life. Two worlds. One account. Endless possibilities!"
    }
  }

};


// ======================================
// ERROR HANDLING
// ======================================

function friendlyError(error, fallback) {
  console.error("PRIME VATAR diagnostic:", error);

  if (error instanceof Error && !error.code && error.message) {
    return error.message;
  }

  return fallback;
}


// ======================================
// DISPLAY MESSAGES
// ======================================

function showMessage(text) {
  if (message) {
    message.textContent = text;
  }
}


// ======================================
// INPUT VALUE
// ======================================

function getValue(id) {
  return document.getElementById(id)?.value?.trim() || "";
}


// ======================================
// ACCOUNT THEME
// ======================================

function clearAccountTheme() {
  document.body.removeAttribute("data-account-type");
}


// ======================================
// HIDE MAIN SECTIONS
// ======================================

function hideMainSections() {
  if (welcomeSection) welcomeSection.hidden = true;
  if (authChoiceSection) authChoiceSection.hidden = true;
  if (authSection) authSection.hidden = true;
  if (dashboardSection) dashboardSection.hidden = true;
}


// ======================================
// LANDING PAGE
// ======================================

function showWelcomePage() {
  clearAccountTheme();
  hideMainSections();

  if (welcomeSection) {
    welcomeSection.hidden = false;
  }

  showMessage("");
}


// ======================================
// AUTHENTICATION CHOICES
// ======================================

function showAuthChoices() {
  hideMainSections();

  if (authChoiceSection) {
    authChoiceSection.hidden = false;
  }

  showMessage("");
}


// ======================================
// LOGIN PAGE
// ======================================

function showLoginForm() {
  hideMainSections();

  if (authSection) authSection.hidden = false;
  if (loginForm) loginForm.hidden = false;
  if (registerForm) registerForm.hidden = true;

  showLoginButton?.classList.add("active");
  showRegisterButton?.classList.remove("active");

  showMessage("");
}


// ======================================
// REGISTRATION PAGE
// ======================================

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


// ======================================
// NAVIGATION BUTTONS
// ======================================

joinNowButton?.addEventListener("click", showAuthChoices);

joinEarnButton?.addEventListener("click", showAuthChoices);

chooseRegisterButton?.addEventListener("click", showRegisterForm);

chooseLoginButton?.addEventListener("click", showLoginForm);

backToWelcomeButton?.addEventListener("click", showWelcomePage);

backToChoicesButton?.addEventListener("click", showAuthChoices);

showLoginButton?.addEventListener("click", showLoginForm);

showRegisterButton?.addEventListener("click", showRegisterForm);

loginRegisterLink?.addEventListener("click", (event) => {
  event.preventDefault();
  showRegisterForm();
});


// ======================================
// ACCOUNT TYPE REQUIREMENTS
// ======================================

function updateAccountTypeRequirements() {
  if (!accountTypeInput) return;

  const accountType = accountTypeInput.value;

  const needsLagosLifeDetails =
    accountType === "lagos-life" ||
    accountType === "both";

  if (gameUsernameInput) {
    gameUsernameInput.required = needsLagosLifeDetails;

    gameUsernameInput.placeholder = needsLagosLifeDetails
      ? "Enter your Lagos Life username"
      : "Not required for Real Life accounts";
  }

  if (fullNameInput) {
    fullNameInput.required = needsLagosLifeDetails;
  }

  if (fullNameField) {
    fullNameField.hidden = !needsLagosLifeDetails;
  }

  if (gameUsernameField) {
    gameUsernameField.hidden = !needsLagosLifeDetails;
  }
}

accountTypeInput?.addEventListener(
  "change",
  updateAccountTypeRequirements
);


// ======================================
// PASSWORD VISIBILITY
// ======================================

document.querySelectorAll(".password-toggle").forEach((button) => {

  button.addEventListener("click", () => {

    const wrapper = button.closest(".password-wrapper");
    const passwordInput = wrapper?.querySelector("input");

    if (!passwordInput) return;

    const showPassword = passwordInput.type === "password";

    passwordInput.type = showPassword ? "text" : "password";

    button.textContent = showPassword ? "HIDE" : "SHOW";

    button.setAttribute(
      "aria-label",
      showPassword ? "Hide password" : "Show password"
    );

  });

});


// ======================================
// ACCOUNT-SPECIFIC WELCOME DISPLAY
// ======================================

function displayAccountWelcome(accountType, mode = "login") {

  const accountMessages = welcomeMessages[accountType];

  if (!accountMessages) return;

  const selectedMessage =
    accountMessages[mode] || accountMessages.login;

  if (accountWelcomeTitle) {
    accountWelcomeTitle.textContent = selectedMessage.title;
  }

  if (accountWelcomeText) {
    accountWelcomeText.textContent = selectedMessage.text;
  }

}


// ======================================
// DASHBOARD MENU
// ======================================

function closeDashboardMenu() {
  if (!dashboardMenuPanel || !dashboardMenuButton) return;

  dashboardMenuPanel.hidden = true;

  dashboardMenuButton.setAttribute("aria-expanded", "false");
}

dashboardMenuButton?.addEventListener("click", () => {

  if (!dashboardMenuPanel) return;

  const isOpening = dashboardMenuPanel.hidden;

  dashboardMenuPanel.hidden = !isOpening;

  dashboardMenuButton.setAttribute(
    "aria-expanded",
    String(isOpening)
  );

});


// ======================================
// DASHBOARD NAVIGATION
// ======================================

const dashboardTargets = {
  dashboard: "dashboardHome",
  transactions: "transactionSection",
  features: "primeSenderSection",
  services: "realLifeServices",
  leaderboard: "leaderboardSection",
  "house-plans": "realLifeServices",
  decorators: "decoratorMarketplace",
  "decorator-application": "decoratorMarketplace",
  "prime-lighton": "realLifeServices"
};

document.querySelectorAll("[data-dashboard-view]").forEach((button) => {

  button.addEventListener("click", () => {

    const view = button.dataset.dashboardView;
    const targetId = dashboardTargets[view];

    closeDashboardMenu();

    if (!targetId) return;

    const target = document.getElementById(targetId);

    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }

  });

});


// ======================================
// DASHBOARD
// ======================================

async function displayDashboard(user, welcomeMode = "login") {

  if (!user || dashboardLoading) return;

  dashboardLoading = true;

  try {

    const profile = await getUserProfile(user.uid);

    if (!profile) {
      throw new Error("Your account profile could not be found.");
    }

    const allowedTypes = [
      "lagos-life",
      "real-life",
      "both"
    ];

    if (!allowedTypes.includes(profile.accountType)) {
      throw new Error("Your account information could not be verified.");
    }

    // APPLY ACCOUNT COLOUR THEME
    document.body.dataset.accountType = profile.accountType;

    // ACCOUNT-SPECIFIC WELCOME MESSAGE
    displayAccountWelcome(profile.accountType, welcomeMode);

    // USER GREETING
    const greeting = document.getElementById("userGreeting");

    if (greeting) {

      const displayName =
        profile.accountType === "real-life"
          ? profile.websiteUsername
          : profile.fullName || profile.websiteUsername;

      greeting.textContent =
        `Welcome, ${displayName}! Your PRIME VATAR username is ${profile.websiteUsername}.`;

    }

    // SHOW DASHBOARD
    hideMainSections();

    if (dashboardSection) {
      dashboardSection.hidden = false;
    }

    closeDashboardMenu();

    showMessage("");

  } finally {
    dashboardLoading = false;
  }

}


// ======================================
// FORGOT PASSWORD
// ======================================

forgotPasswordButton?.addEventListener("click", async () => {

  const email = getValue("loginEmail");

  if (!email) {
    showMessage("Please enter your email address first.");
    document.getElementById("loginEmail")?.focus();
    return;
  }

  forgotPasswordButton.disabled = true;

  showMessage("");

  try {

    await resetUserPassword(email);

    showMessage(
      "If an account matches that email, check your inbox and spam folder for a reset email."
    );

  } catch (error) {

    showMessage(
      friendlyError(error, "Unable to send the reset email.")
    );

  } finally {

    forgotPasswordButton.disabled = false;

  }

});


// ======================================
// REGISTRATION
// ======================================

registerForm?.addEventListener("submit", async (event) => {

  event.preventDefault();

  if (!registerButton || registrationInProgress) return;

  registrationInProgress = true;

  registerButton.disabled = true;
  registerButton.textContent = "CREATING ACCOUNT...";

  showMessage("");

  const policyCheckbox = document.getElementById("acceptedPolicies");

  const selectedAccountType = getValue("accountType");

  const needsLagosLifeDetails =
    selectedAccountType === "lagos-life" ||
    selectedAccountType === "both";

  const data = {

    fullName: needsLagosLifeDetails
      ? getValue("fullName")
      : "",

    websiteUsername: getValue("websiteUsername"),

    gameUsername: needsLagosLifeDetails
      ? getValue("gameUsername")
      : "",

    phone: getValue("phone"),

    email: getValue("registerEmail"),

    password:
      document.getElementById("registerPassword")?.value || "",

    confirmPassword:
      document.getElementById("confirmPassword")?.value || "",

    accountType: selectedAccountType,

    acceptedPolicies: policyCheckbox?.checked === true

  };

  try {

    const user = await registerUser(data);

    registerForm.reset();

    updateAccountTypeRequirements();

    await displayDashboard(user, "registration");

  } catch (error) {

    showMessage(
      friendlyError(error, "Registration failed. Please try again.")
    );

  } finally {

    registrationInProgress = false;

    registerButton.disabled = false;
    registerButton.textContent = "CREATE MY ACCOUNT";

  }

});


// ======================================
// LOGIN
// ======================================

loginForm?.addEventListener("submit", async (event) => {

  event.preventDefault();

  if (!loginButton || loginInProgress) return;

  loginInProgress = true;

  loginButton.disabled = true;
  loginButton.textContent = "LOGGING IN...";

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

    loginInProgress = false;

    loginButton.disabled = false;
    loginButton.textContent = "LOG IN";

  }

});


// ======================================
// LOGOUT
// ======================================

logoutButton?.addEventListener("click", async () => {

  logoutButton.disabled = true;

  try {

    await logoutUser();

    closeDashboardMenu();

    showWelcomePage();

  } catch (error) {

    showMessage(
      friendlyError(error, "Logout failed. Please try again.")
    );

  } finally {

    logoutButton.disabled = false;

  }

});


// ======================================
// FIREBASE AUTHENTICATION STATE
// ======================================

onAuthStateChanged(auth, async (user) => {

  if (registrationInProgress || dashboardLoading) return;

  if (!user) {

    showWelcomePage();

    return;

  }

  try {

    await displayDashboard(user, "login");

  } catch (error) {

    console.error("Dashboard loading diagnostic:", error);

    hideMainSections();

    if (authSection) {
      authSection.hidden = false;
    }

    if (loginForm) {
      loginForm.hidden = false;
    }

    if (registerForm) {
      registerForm.hidden = true;
    }

    showMessage(
      friendlyError(
        error,
        "Unable to load your dashboard. Please try again."
      )
    );

  }

});


// ======================================
// INITIAL PAGE SETUP
// ======================================

updateAccountTypeRequirements();

closeDashboardMenu();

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

// ======================================
// PAGE ELEMENTS
// ======================================

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const authSection = document.getElementById("authSection");
const dashboardSection = document.getElementById("dashboardSection");
const welcomeSection = document.getElementById("welcomeSection");
const authChoiceSection = document.getElementById("authChoiceSection");

const message = document.getElementById("message");

const joinNowButton = document.getElementById("joinNowButton");
const joinEarnButton = document.getElementById("joinEarnButton");

const chooseRegisterButton = document.getElementById("chooseRegisterButton");
const chooseLoginButton = document.getElementById("chooseLoginButton");
const backToWelcomeButton = document.getElementById("backToWelcomeButton");
const backToChoicesButton = document.getElementById("backToChoicesButton");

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

const gameUsernameField = document.getElementById("gameUsernameField");
const fullNameField = document.getElementById("fullNameField");

const dashboardMenuButton = document.getElementById("dashboardMenuButton");
const dashboardMenuPanel = document.getElementById("dashboardMenuPanel");

const accountWelcomeTitle = document.getElementById("accountWelcomeTitle");
const accountWelcomeText = document.getElementById("accountWelcomeText");

let registrationInProgress = false;
let dashboardLoading = false;
let loginInProgress = false;


// ======================================
// ACCOUNT WELCOME MESSAGES
// ======================================

const welcomeMessages = {

  "lagos-life": {
    registration: {
      title: "WELCOME TO YOUR LAGOS LIFE EXPERIENCE! 👑",
      text: "You've just joined a space for players who love creating, designing and decorating their virtual homes. Discover beautiful in-game house inspiration, explore decoration opportunities and connect with decorators who understand your creativity. Your Lagos Life journey has a new home at PRIME VATAR. Create it. Decorate it. Make it yours!"
    },

    login: {
      title: "WELCOME BACK, LAGOS LIFE STAR! 👑",
      text: "Your virtual home journey continues! Come back to discover fresh house inspiration, explore decoration opportunities and keep creating the Lagos Life home you've always imagined. There's always something new to make your virtual world more exciting. Your PRIME VATAR experience continues!"
    }
  },

  "real-life": {
    registration: {
      title: "WELCOME TO PRIME VATAR REAL LIFE! 🏡",
      text: "Your dream home deserves a PRIME beginning! You've joined a space where you can explore custom house designs, professional house plans, architectural blueprints, building layouts, interior and exterior decoration, and PRIME LIGHTON designer lighting products. Whether you're planning to build from scratch or redesign your home, let's turn your ideas into a vision. Plan it. Design it. Build your vision!"
    },

    login: {
      title: "WELCOME BACK, HOME DESIGNER! 🏡",
      text: "Your real-world home journey continues! Explore house planning ideas, architectural designs, decoration inspiration and PRIME LIGHTON designer lighting products. Whatever stage your home project is at, PRIME VATAR is here to help you move your vision forward. Let's make your next idea a PRIME one!"
    }
  },

  "both": {
    registration: {
      title: "WELCOME TO THE COMPLETE PRIME VATAR EXPERIENCE! 👑",
      text: "Why choose one world when you can enjoy both? You've joined a community where your Lagos Life creativity meets your real-world home ambitions. Explore virtual house inspiration and decoration opportunities while discovering real-life house plans, architectural designs, decoration services and PRIME LIGHTON products. Two worlds. One account. Endless possibilities. Your complete PRIME journey starts now!"
    },

    login: {
      title: "WELCOME BACK TO BOTH WORLDS! 👑",
      text: "Your PRIME VATAR experience is waiting! Continue exploring your Lagos Life creativity and your real-world house projects, all from one account. Discover inspiration, explore design opportunities and keep bringing your ideas to life. Two worlds. One account. Endless possibilities!"
    }
  }

};


// ======================================
// ERROR HANDLING
// ======================================

function friendlyError(error, fallback) {
  console.error("PRIME VATAR diagnostic:", error);

  if (error instanceof Error && !error.code && error.message) {
    return error.message;
  }

  return fallback;
}


// ======================================
// DISPLAY MESSAGES
// ======================================

function showMessage(text) {
  if (message) {
    message.textContent = text;
  }
}


// ======================================
// INPUT VALUE
// ======================================

function getValue(id) {
  return document.getElementById(id)?.value?.trim() || "";
}


// ======================================
// ACCOUNT THEME
// ======================================

function clearAccountTheme() {
  document.body.removeAttribute("data-account-type");
}


// ======================================
// HIDE MAIN SECTIONS
// ======================================

function hideMainSections() {
  if (welcomeSection) welcomeSection.hidden = true;
  if (authChoiceSection) authChoiceSection.hidden = true;
  if (authSection) authSection.hidden = true;
  if (dashboardSection) dashboardSection.hidden = true;
}


// ======================================
// LANDING PAGE
// ======================================

function showWelcomePage() {
  clearAccountTheme();
  hideMainSections();

  if (welcomeSection) {
    welcomeSection.hidden = false;
  }

  showMessage("");
}


// ======================================
// AUTHENTICATION CHOICES
// ======================================

function showAuthChoices() {
  hideMainSections();

  if (authChoiceSection) {
    authChoiceSection.hidden = false;
  }

  showMessage("");
}


// ======================================
// LOGIN PAGE
// ======================================

function showLoginForm() {
  hideMainSections();

  if (authSection) authSection.hidden = false;
  if (loginForm) loginForm.hidden = false;
  if (registerForm) registerForm.hidden = true;

  showLoginButton?.classList.add("active");
  showRegisterButton?.classList.remove("active");

  showMessage("");
}


// ======================================
// REGISTRATION PAGE
// ======================================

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


// ======================================
// NAVIGATION BUTTONS
// ======================================

joinNowButton?.addEventListener("click", showAuthChoices);

joinEarnButton?.addEventListener("click", showAuthChoices);

chooseRegisterButton?.addEventListener("click", showRegisterForm);

chooseLoginButton?.addEventListener("click", showLoginForm);

backToWelcomeButton?.addEventListener("click", showWelcomePage);

backToChoicesButton?.addEventListener("click", showAuthChoices);

showLoginButton?.addEventListener("click", showLoginForm);

showRegisterButton?.addEventListener("click", showRegisterForm);

loginRegisterLink?.addEventListener("click", (event) => {
  event.preventDefault();
  showRegisterForm();
});


// ======================================
// ACCOUNT TYPE REQUIREMENTS
// ======================================

function updateAccountTypeRequirements() {
  if (!accountTypeInput) return;

  const accountType = accountTypeInput.value;

  const needsLagosLifeDetails =
    accountType === "lagos-life" ||
    accountType === "both";

  if (gameUsernameInput) {
    gameUsernameInput.required = needsLagosLifeDetails;

    gameUsernameInput.placeholder = needsLagosLifeDetails
      ? "Enter your Lagos Life username"
      : "Not required for Real Life accounts";
  }

  if (fullNameInput) {
    fullNameInput.required = needsLagosLifeDetails;
  }

  if (fullNameField) {
    fullNameField.hidden = !needsLagosLifeDetails;
  }

  if (gameUsernameField) {
    gameUsernameField.hidden = !needsLagosLifeDetails;
  }
}

accountTypeInput?.addEventListener(
  "change",
  updateAccountTypeRequirements
);


// ======================================
// PASSWORD VISIBILITY
// ======================================

document.querySelectorAll(".password-toggle").forEach((button) => {

  button.addEventListener("click", () => {

    const wrapper = button.closest(".password-wrapper");
    const passwordInput = wrapper?.querySelector("input");

    if (!passwordInput) return;

    const showPassword = passwordInput.type === "password";

    passwordInput.type = showPassword ? "text" : "password";

    button.textContent = showPassword ? "HIDE" : "SHOW";

    button.setAttribute(
      "aria-label",
      showPassword ? "Hide password" : "Show password"
    );

  });

});


// ======================================
// ACCOUNT-SPECIFIC WELCOME DISPLAY
// ======================================

function displayAccountWelcome(accountType, mode = "login") {

  const accountMessages = welcomeMessages[accountType];

  if (!accountMessages) return;

  const selectedMessage =
    accountMessages[mode] || accountMessages.login;

  if (accountWelcomeTitle) {
    accountWelcomeTitle.textContent = selectedMessage.title;
  }

  if (accountWelcomeText) {
    accountWelcomeText.textContent = selectedMessage.text;
  }

}


// ======================================
// DASHBOARD MENU
// ======================================

function closeDashboardMenu() {
  if (!dashboardMenuPanel || !dashboardMenuButton) return;

  dashboardMenuPanel.hidden = true;

  dashboardMenuButton.setAttribute("aria-expanded", "false");
}

dashboardMenuButton?.addEventListener("click", () => {

  if (!dashboardMenuPanel) return;

  const isOpening = dashboardMenuPanel.hidden;

  dashboardMenuPanel.hidden = !isOpening;

  dashboardMenuButton.setAttribute(
    "aria-expanded",
    String(isOpening)
  );

});


// ======================================
// DASHBOARD NAVIGATION
// ======================================

const dashboardTargets = {
  dashboard: "dashboardHome",
  transactions: "transactionSection",
  features: "primeSenderSection",
  services: "realLifeServices",
  leaderboard: "leaderboardSection",
  "house-plans": "realLifeServices",
  decorators: "decoratorMarketplace",
  "decorator-application": "decoratorMarketplace",
  "prime-lighton": "realLifeServices"
};

document.querySelectorAll("[data-dashboard-view]").forEach((button) => {

  button.addEventListener("click", () => {

    const view = button.dataset.dashboardView;
    const targetId = dashboardTargets[view];

    closeDashboardMenu();

    if (!targetId) return;

    const target = document.getElementById(targetId);

    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }

  });

});


// ======================================
// DASHBOARD
// ======================================

async function displayDashboard(user, welcomeMode = "login") {

  if (!user || dashboardLoading) return;

  dashboardLoading = true;

  try {

    const profile = await getUserProfile(user.uid);

    if (!profile) {
      throw new Error("Your account profile could not be found.");
    }

    const allowedTypes = [
      "lagos-life",
      "real-life",
      "both"
    ];

    if (!allowedTypes.includes(profile.accountType)) {
      throw new Error("Your account information could not be verified.");
    }

    // APPLY ACCOUNT COLOUR THEME
    document.body.dataset.accountType = profile.accountType;

    // ACCOUNT-SPECIFIC WELCOME MESSAGE
    displayAccountWelcome(profile.accountType, welcomeMode);

    // USER GREETING
    const greeting = document.getElementById("userGreeting");

    if (greeting) {

      const displayName =
        profile.accountType === "real-life"
          ? profile.websiteUsername
          : profile.fullName || profile.websiteUsername;

      greeting.textContent =
        `Welcome, ${displayName}! Your PRIME VATAR username is ${profile.websiteUsername}.`;

    }

    // SHOW DASHBOARD
    hideMainSections();

    if (dashboardSection) {
      dashboardSection.hidden = false;
    }

    closeDashboardMenu();

    showMessage("");

  } finally {
    dashboardLoading = false;
  }

}


// ======================================
// FORGOT PASSWORD
// ======================================

forgotPasswordButton?.addEventListener("click", async () => {

  const email = getValue("loginEmail");

  if (!email) {
    showMessage("Please enter your email address first.");
    document.getElementById("loginEmail")?.focus();
    return;
  }

  forgotPasswordButton.disabled = true;

  showMessage("");

  try {

    await resetUserPassword(email);

    showMessage(
      "If an account matches that email, check your inbox and spam folder for a reset email."
    );

  } catch (error) {

    showMessage(
      friendlyError(error, "Unable to send the reset email.")
    );

  } finally {

    forgotPasswordButton.disabled = false;

  }

});


// ======================================
// REGISTRATION
// ======================================

registerForm?.addEventListener("submit", async (event) => {

  event.preventDefault();

  if (!registerButton || registrationInProgress) return;

  registrationInProgress = true;

  registerButton.disabled = true;
  registerButton.textContent = "CREATING ACCOUNT...";

  showMessage("");

  const policyCheckbox = document.getElementById("acceptedPolicies");

  const selectedAccountType = getValue("accountType");

  const needsLagosLifeDetails =
    selectedAccountType === "lagos-life" ||
    selectedAccountType === "both";

  const data = {

    fullName: needsLagosLifeDetails
      ? getValue("fullName")
      : "",

    websiteUsername: getValue("websiteUsername"),

    gameUsername: needsLagosLifeDetails
      ? getValue("gameUsername")
      : "",

    phone: getValue("phone"),

    email: getValue("registerEmail"),

    password:
      document.getElementById("registerPassword")?.value || "",

    confirmPassword:
      document.getElementById("confirmPassword")?.value || "",

    accountType: selectedAccountType,

    acceptedPolicies: policyCheckbox?.checked === true

  };

  try {

    const user = await registerUser(data);

    registerForm.reset();

    updateAccountTypeRequirements();

    await displayDashboard(user, "registration");

  } catch (error) {

    showMessage(
      friendlyError(error, "Registration failed. Please try again.")
    );

  } finally {

    registrationInProgress = false;

    registerButton.disabled = false;
    registerButton.textContent = "CREATE MY ACCOUNT";

  }

});


// ======================================
// LOGIN
// ======================================

loginForm?.addEventListener("submit", async (event) => {

  event.preventDefault();

  if (!loginButton || loginInProgress) return;

  loginInProgress = true;

  loginButton.disabled = true;
  loginButton.textContent = "LOGGING IN...";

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

    loginInProgress = false;

    loginButton.disabled = false;
    loginButton.textContent = "LOG IN";

  }

});


// ======================================
// LOGOUT
// ======================================

logoutButton?.addEventListener("click", async () => {

  logoutButton.disabled = true;

  try {

    await logoutUser();

    closeDashboardMenu();

    showWelcomePage();

  } catch (error) {

    showMessage(
      friendlyError(error, "Logout failed. Please try again.")
    );

  } finally {

    logoutButton.disabled = false;

  }

});


// ======================================
// FIREBASE AUTHENTICATION STATE
// ======================================

onAuthStateChanged(auth, async (user) => {

  if (registrationInProgress || dashboardLoading) return;

  if (!user) {

    showWelcomePage();

    return;

  }

  try {

    await displayDashboard(user, "login");

  } catch (error) {

    console.error("Dashboard loading diagnostic:", error);

    hideMainSections();

    if (authSection) {
      authSection.hidden = false;
    }

    if (loginForm) {
      loginForm.hidden = false;
    }

    if (registerForm) {
      registerForm.hidden = true;
    }

    showMessage(
      friendlyError(
        error,
        "Unable to load your dashboard. Please try again."
      )
    );

  }

});


// ======================================
// INITIAL PAGE SETUP
// ======================================

updateAccountTypeRequirements();

closeDashboardMenu();
