
import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import { db } from "./firebase.js";

// CREATE USER PROFILE
export async function createUserProfile(uid, data) {
  // Check required input
  if (!uid || !data || typeof data !== "object") {
    throw new Error("Invalid registration information.");
  }

  const fullName = String(data.fullName || "").trim();
  const websiteUsername = String(data.websiteUsername || "").trim();
  const gameUsername = String(data.gameUsername || "").trim();
  const phone = String(data.phone || "").trim();
  const email = String(data.email || "").trim().toLowerCase();
  const accountType = data.accountType;

  // Check required fields
  if (!fullName || !websiteUsername || !phone || !email) {
    throw new Error("Please complete all required fields.");
  }

  // Validate account type
  if (!["lagos-life", "real-life", "both"].includes(accountType)) {
    throw new Error("Please select a valid account type.");
  }

  // Lagos Life username is required for these account types
  if (accountType !== "real-life" && !gameUsername) {
    throw new Error("Please enter your Lagos Life username.");
  }

  // Normalize username document IDs
  const usernameKey = websiteUsername.toLowerCase();
  const gameUsernameKey = gameUsername.toLowerCase();

  // Firestore document references
  const profileRef = doc(db, "users", uid);

  const usernameRef = doc(
    db,
    "usernames",
    usernameKey
  );

  const gameUsernameRef = gameUsername
    ? doc(db, "lagosLifeUsernames", gameUsernameKey)
    : null;

  // Create profile and reserve usernames atomically
  await runTransaction(db, async (transaction) => {

    // Check website username
    const usernameSnapshot = await transaction.get(usernameRef);

    if (usernameSnapshot.exists()) {
      throw new Error("That website username is already taken.");
    }

    // Check Lagos Life username when provided
    if (gameUsernameRef) {
      const gameUsernameSnapshot = await transaction.get(
        gameUsernameRef
      );

      if (gameUsernameSnapshot.exists()) {
        throw new Error(
          "That Lagos Life username is already registered."
        );
      }
    }

    // Reserve website username
    transaction.set(usernameRef, {
      uid,
      createdAt: serverTimestamp()
    });

    // Reserve Lagos Life username
    if (gameUsernameRef) {
      transaction.set(gameUsernameRef, {
        uid,
        createdAt: serverTimestamp()
      });
    }

    // Save user profile
    transaction.set(profileRef, {
      uid,
      fullName,
      websiteUsername,
      gameUsername,
      accountType,
      phone,
      email,
      profilePictureUrl: null,
      role: "user",
      decoratorStatus: "not_applied",
      createdAt: serverTimestamp()
    });
  });

  return true;
}

// GET USER PROFILE
export async function getUserProfile(uid) {
  if (!uid) {
    throw new Error("A valid user ID is required.");
  }

  const profileRef = doc(db, "users", uid);
  const snapshot = await getDoc(profileRef);

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data();
}
