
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

// FIREBASE ERROR MESSAGES
function getFriendlyAuthError(error, action) {
  const code = error?.code || "";

  if (action === "register") {
    if (code === "auth/email-already-in-use") {
      return "This email address is already registered. Please log in instead.";
    }

    if (code === "auth/invalid-email") {
      return "Please enter a valid email address.";
    }

    if (code === "auth/weak-password") {
      return "Please choose a stronger password.";
    }

    if (code === "auth/too-many-requests") {
      return "Too many attempts. Please try again later.";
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
  const validationError = validateRegistration(data);

  if (validationError) {
    throw new Error(validationError);
  }

  const email = String(data.email || "")
    .trim()
    .toLowerCase();

  let user = null;

  try {
    // CREATE AUTHENTICATION ACCOUNT
    const credentials = await createUserWithEmailAndPassword(
      auth,
      email,
      data.password
    );

    user = credentials.user;

    // CREATE FIRESTORE PROFILE
    await createUserProfile(user.uid, {
      fullName: String(data.fullName || "").trim(),
      websiteUsername: String(data.websiteUsername || "").trim(),
      gameUsername: String(data.gameUsername || "").trim(),
      phone: String(data.phone || "").trim(),
      email,
      accountType: data.accountType
    });

    return user;

  } catch (error) {
    console.error("Registration diagnostic:", error);

    // REMOVE AUTH ACCOUNT IF PROFILE CREATION FAILED
    if (user) {
      try {
        await deleteUser(user);

      } catch (cleanupError) {
        console.error("Account cleanup diagnostic:", cleanupError);

        // Prevent the incomplete account from remaining signed in.
        try {
          await signOut(auth);
        } catch (signOutError) {
          console.error("Sign-out diagnostic:", signOutError);
        }

        throw new Error(
          "Your account setup could not be completed. Please contact support before trying again."
        );
      }

      throw new Error(
        "Your account profile could not be saved. Please check your details and try again."
      );
    }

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
    console.error("Login diagnostic:", error);

    throw new Error(getFriendlyAuthError(error, "login"));
  }
}

// RESET PASSWORD
export async function resetUserPassword(email) {
  const cleanEmail = String(email || "")
    .trim()
    .toLowerCase();

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!cleanEmail) {
    throw new Error("Please enter your email address first.");
  }

  if (!emailPattern.test(cleanEmail)) {
    throw new Error("Please enter a valid email address.");
  }

  try {
    await sendPasswordResetEmail(auth, cleanEmail);
    return true;

  } catch (error) {
    console.error("Password reset diagnostic:", error);

    throw new Error(getFriendlyAuthError(error, "reset"));
  }
}

// LOGOUT USER
export async function logoutUser() {
  try {
    await signOut(auth);
    return true;

  } catch (error) {
    console.error("Logout diagnostic:", error);

    throw new Error("Logout failed. Please try again.");
  }
}
