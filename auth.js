
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  deleteUser,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import { auth } from "./firebase.js";

import {
  validateRegistration,
  validateLogin
} from "./validation.js";

import { createUserProfile } from "./firestore.js";

// FRIENDLY FIREBASE ERROR MESSAGES
function getFriendlyAuthError(error, action) {
  const code = error?.code || "";

  if (action === "register") {
    if (code === "auth/email-already-in-use") {
      return "Unable to create your account with these details. Please try another email address.";
    }

    if (code === "auth/invalid-email") {
      return "Please enter a valid email address.";
    }

    if (code === "auth/weak-password") {
      return "Please choose a stronger password.";
    }

    return "Registration failed. Please try again.";
  }

  if (action === "login") {
    if (
      code === "auth/invalid-credential" ||
      code === "auth/wrong-password" ||
      code === "auth/user-not-found" ||
      code === "auth/invalid-email"
    ) {
      return "Incorrect email or password. Please try again.";
    }

    if (code === "auth/too-many-requests") {
      return "Too many attempts. Please try again later.";
    }

    return "Login failed. Please try again.";
  }

  if (action === "reset") {
    if (code === "auth/invalid-email") {
      return "Please enter a valid email address.";
    }

    if (code === "auth/too-many-requests") {
      return "Too many attempts. Please try again later.";
    }

    return "Unable to send the reset email. Please try again.";
  }

  return "Something went wrong. Please try again.";
}

// REGISTER USER
export async function registerUser(data) {
  // CHECK REGISTRATION INFORMATION
  const validationError = validateRegistration(data);

  if (validationError) {
    throw new Error(validationError);
  }

  const email = String(data.email || "")
    .trim()
    .toLowerCase();

  let user = null;

  try {
    // CREATE FIREBASE AUTH ACCOUNT
    const credentials = await createUserWithEmailAndPassword(
      auth,
      email,
      data.password
    );

    user = credentials.user;

    // SAVE USER PROFILE
    // Passwords are never stored in Firestore.
    await createUserProfile(user.uid, {
      fullName: data.fullName,
      websiteUsername: data.websiteUsername,
      gameUsername: data.gameUsername || "",
      phone: data.phone,
      email,
      accountType: data.accountType
    });

    return user;

  } catch (error) {

    // CLEAN UP AUTH ACCOUNT IF PROFILE CREATION FAILED
    if (user) {
      try {
        await deleteUser(user);
      } catch (cleanupError) {
        throw new Error(
          "Your account could not be completed. Please contact support."
        );
      }

      throw new Error(
        error.message || "Unable to save your profile. Please try again."
      );
    }

    // MAP FIREBASE AUTH ERRORS
    throw new Error(getFriendlyAuthError(error, "register"));
  }
}

// LOGIN USER
export async function loginUser(email, password) {
  const validationError = validateLogin(email, password);

  if (validationError) {
    throw new Error(validationError);
  }

  const cleanEmail = String(email)
    .trim()
    .toLowerCase();

  try {
    const credentials = await signInWithEmailAndPassword(
      auth,
      cleanEmail,
      password
    );

    return credentials.user;

  } catch (error) {
    throw new Error(getFriendlyAuthError(error, "login"));
  }
}

// RESET PASSWORD
export async function resetUserPassword(email) {
  const cleanEmail = String(email || "")
    .trim()
    .toLowerCase();

  if (!cleanEmail) {
    throw new Error("Please enter your email address first.");
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(cleanEmail)) {
    throw new Error("Please enter a valid email address.");
  }

  try {
    await sendPasswordResetEmail(auth, cleanEmail);
    return true;

  } catch (error) {
    throw new Error(getFriendlyAuthError(error, "reset"));
  }
}

// LOGOUT USER
export async function logoutUser() {
  try {
    await signOut(auth);
    return true;

  } catch (error) {
    throw new Error("Logout failed. Please try again.");
  }
}
