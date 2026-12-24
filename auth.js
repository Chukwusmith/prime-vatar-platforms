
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
  validateLogin,
  validateEmail
} from "./validation.js";

import { createUserProfile } from "./firestore.js";

// FRIENDLY FIREBASE ERROR MESSAGES
function getFriendlyAuthError(error, action = "login") {
  const code = error?.code || "";

  const messages = {
    "auth/email-already-in-use":
      "This email address is already registered. Please log in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Your password is too weak. Please choose a stronger password.",

    "auth/user-not-found":
      "No account was found with this email address.",

    "auth/wrong-password":
      "Incorrect email or password.",

    "auth/invalid-credential":
      "Incorrect email or password.",

    "auth/too-many-requests":
      "Too many attempts. Please wait and try again.",

    "auth/network-request-failed":
      "Network problem. Check your internet connection.",

    "auth/user-disabled":
      "This account has been disabled. Please contact support."
  };

  return messages[code] ||
    (action === "register"
      ? "Registration failed. Please try again."
      : "Something went wrong. Please try again.");
}

// REGISTER USER
export async function registerUser(data) {
  const validationError = validateRegistration(data);

  if (validationError) {
    throw new Error(validationError);
  }

  const email = data.email.trim().toLowerCase();

  let userCredential;

  try {
    userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      data.password
    );

  } catch (error) {
    throw new Error(
      getFriendlyAuthError(error, "register")
    );
  }

  const user = userCredential.user;

  try {
    await createUserProfile(user.uid, {
      fullName: data.fullName?.trim() || "",
      websiteUsername: data.websiteUsername.trim(),
      gameUsername: data.gameUsername?.trim() || "",
      accountType: data.accountType,
      phone: data.phone.trim(),
      email
    });

    return user;

  } catch (error) {
    console.error(
      "Profile creation failed:",
      error
    );

    // REMOVE AUTH ACCOUNT IF PROFILE CREATION FAILS
    try {
      await deleteUser(user);

    } catch (cleanupError) {
      console.error(
        "Account cleanup failed:",
        cleanupError
      );

      try {
        await signOut(auth);
      } catch (signOutError) {
        console.error(
          "Sign-out after cleanup failure:",
          signOutError
        );
      }

      throw new Error(
        "Your account was created, but your profile could not be saved. Please contact support before registering again."
      );
    }

    throw new Error(
      error?.message ||
      "We could not save your profile. Please try registering again."
    );
  }
}

// LOGIN USER
export async function loginUser(email, password) {
  const validationError = validateLogin(email, password);

  if (validationError) {
    throw new Error(validationError);
  }

  try {
    const result = await signInWithEmailAndPassword(
      auth,
      email.trim().toLowerCase(),
      password
    );

    return result.user;

  } catch (error) {
    throw new Error(
      getFriendlyAuthError(error, "login")
    );
  }
}

// RESET PASSWORD
export async function resetUserPassword(email) {
  const cleanEmail =
    typeof email === "string"
      ? email.trim().toLowerCase()
      : "";

  const validationError = validateEmail(cleanEmail);

  if (validationError) {
    throw new Error(validationError);
  }

  try {
    await sendPasswordResetEmail(
      auth,
      cleanEmail
    );

  } catch (error) {
    throw new Error(
      getFriendlyAuthError(error, "login")
    );
  }
}

// LOGOUT USER
export async function logoutUser() {
  try {
    await signOut(auth);

  } catch (error) {
    console.error(
      "Logout failed:",
      error
    );

    throw new Error(
      "Unable to log out. Please try again."
    );
  }
}
