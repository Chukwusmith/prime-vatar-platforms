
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

// REGISTER USER
export async function registerUser(data) {
  const validationError = validateRegistration(data);

  if (validationError) {
    throw new Error(validationError);
  }

  const email = data.email.trim().toLowerCase();

  const credentials = await createUserWithEmailAndPassword(
    auth,
    email,
    data.password
  );

  try {
    // Only send profile information to Firestore.
    // Never store passwords or confirmPassword.
    await createUserProfile(credentials.user.uid, {
      fullName: data.fullName.trim(),
      websiteUsername: data.websiteUsername.trim(),
      gameUsername: data.gameUsername?.trim() || "",
      phone: data.phone.trim(),
      email,
      accountType: data.accountType
    });

    return credentials.user;

  } catch (error) {
    try {
      await deleteUser(credentials.user);
    } catch (cleanupError) {
      throw new Error(
        "Your account was created, but your profile could not be saved. Please contact support."
      );
    }

    throw error;
  }
}

// LOGIN USER
export async function loginUser(email, password) {
  const validationError = validateLogin(email, password);

  if (validationError) {
    throw new Error(validationError);
  }

  const credentials = await signInWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password
  );

  return credentials.user;
}

// RESET PASSWORD
export async function resetUserPassword(email) {
  const cleanEmail = email?.trim().toLowerCase() || "";

  if (!cleanEmail) {
    throw new Error("Please enter your email address first.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error("Please enter a valid email address.");
  }

  await sendPasswordResetEmail(auth, cleanEmail);

  return true;
}

// LOGOUT USER
export async function logoutUser() {
  await signOut(auth);
}
