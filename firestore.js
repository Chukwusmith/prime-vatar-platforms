
import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import { db } from "./firebase.js";

export async function createUserProfile(uid, data) {
  const fullName = data.fullName.trim();
  const websiteUsername = data.websiteUsername.trim();
  const gameUsername = data.gameUsername?.trim() || "";
  const phone = data.phone.trim();
  const email = data.email.trim().toLowerCase();
  const accountType = data.accountType;

  if (!["lagos-life", "real-life", "both"].includes(accountType)) {
    throw new Error("Please select a valid account type.");
  }

  if (accountType !== "real-life" && !gameUsername) {
    throw new Error("Please enter your Lagos Life username.");
  }

  const usernameKey = websiteUsername.toLowerCase();

  const profileRef = doc(db, "users", uid);

  const usernameRef = doc(
    db,
    "websiteUsernames",
    usernameKey
  );

  const gameUsernameRef = gameUsername
    ? doc(db, "lagosLifeUsernames", gameUsername.toLowerCase())
    : null;

  return await runTransaction(db, async (transaction) => {
    // Complete all reads before writing.
    const usernameSnapshot = await transaction.get(usernameRef);

    if (usernameSnapshot.exists()) {
      throw new Error("That website username is already taken.");
    }

    let gameUsernameSnapshot = null;

    if (gameUsernameRef) {
      gameUsernameSnapshot = await transaction.get(gameUsernameRef);

      if (gameUsernameSnapshot.exists()) {
        throw new Error("That Lagos Life username is already registered.");
      }
    }

    // Reserve website username.
    transaction.set(usernameRef, {
      uid,
      createdAt: serverTimestamp()
    });

    // Reserve Lagos Life username when applicable.
    if (gameUsernameRef) {
      transaction.set(gameUsernameRef, {
        uid,
        createdAt: serverTimestamp()
      });
    }

    // Create user profile.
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

    return true;
  });
}

export async function getUserProfile(uid) {
  const profileRef = doc(db, "users", uid);

  const snapshot = await getDoc(profileRef);

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data();
}
