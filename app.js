
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import { auth } from "./firebase.js";
import { registerUser, loginUser, logoutUser } from "./auth.js";
import { getUserProfile } from "./firestore.js";

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const loginSection = document.getElementById("authSection");
const dashboardSection = document.getElementById("dashboardSection");
const welcomeSection = document.getElementById("welcomeSection");
const message = document.getElementById("message");

const showLoginButton = document.getElementById("showLogin");
const showRegisterButton = document.getElementById("showRegister");
const loginButton = document.getElementById("loginButton");
const registerButton = document.getElementById("registerButton");
const logoutButton = document.getElementById("logoutButton");

let registrationInProgress = false;

function showMessage(text) {
  message.textContent = text;
}

function showLoginForm() {
  loginForm.hidden = false;
  registerForm.hidden = true;
  showLoginButton.classList.add("active");
  showRegisterButton.classList.remove("active");
  showMessage("");
}

function showRegisterForm() {
  loginForm.hidden = true;
  registerForm.hidden = false;
  showRegisterButton.classList.add("active");
  showLoginButton.classList.remove("active");
  showMessage("");
}

async function displayDashboard(user) {
  const profile = await getUserProfile(user.uid);

  if (!profile) {
    await logoutUser();
    showMessage("Your profile could not be found. Please contact support.");
    return;
  }

  document.getElementById("userGreeting").textContent =
    `Welcome, ${profile.fullName}! Your PRIME VATAR username is ${profile.websiteUsername}.`;

  loginSection.hidden = true;
  welcomeSection.hidden = true;
  dashboardSection.hidden = false;
}

showLoginButton.addEventListener("click", showLoginForm);
showRegisterButton.addEventListener("click", showRegisterForm);

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  registrationInProgress = true;
  registerButton.disabled = true;
  registerButton.textContent = "Creating account...";
  showMessage("");

  const data = {
    fullName: document.getElementById("fullName").value,
    websiteUsername: document.getElementById("websiteUsername").value,
    gameUsername: document.getElementById("gameUsername").value,
    phone: document.getElementById("phone").value,
    email: document.getElementById("registerEmail").value,
    password: document.getElementById("registerPassword").value,
    confirmPassword: document.getElementById("confirmPassword").value
  };

  try {
    const user = await registerUser(data);
    registerForm.reset();
    await displayDashboard(user);
  } catch (error) {
    showMessage(error.message || "Registration failed. Please try again.");
  } finally {
    registrationInProgress = false;
    registerButton.disabled = false;
    registerButton.textContent = "Create Account";
  }
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  loginButton.disabled = true;
  loginButton.textContent = "Logging in...";
  showMessage("");

  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  try {
    await loginUser(email, password);
    loginForm.reset();
  } catch (error) {
    showMessage(error.message || "Login failed. Please check your details.");
  } finally {
    loginButton.disabled = false;
    loginButton.textContent = "Login";
  }
});

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;

  try {
    await logoutUser();
    showLoginForm();
  } catch (error) {
    showMessage("Logout failed. Please try again.");
  } finally {
    logoutButton.disabled = false;
  }
});

onAuthStateChanged(auth, async (user) => {
  if (registrationInProgress) return;

  if (!user) {
    loginSection.hidden = false;
    dashboardSection.hidden = true;
    welcomeSection.hidden = false;
    return;
  }

  try {
    await displayDashboard(user);
  } catch (error) {
    showMessage("Unable to load your dashboard. Please try again.");
  }
});
