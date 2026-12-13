
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  deleteUser
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import { auth } from "./firebase.js";
import { validateRegistration, validateLogin } from "./validation.js";
import { createUserProfile } from "./firestore.js";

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
    await createUserProfile(credentials.user.uid, {
      ...data,
      email
    });

    return credentials.user;
  } catch (error) {
    try {
      await deleteUser(credentials.user);
    } catch {
      throw new Error(
        "Profile creation failed. Please contact support before trying again."
      );
    }

    throw error;
  }
}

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

export async function logoutUser() {
  await signOut(auth);
  }
  
