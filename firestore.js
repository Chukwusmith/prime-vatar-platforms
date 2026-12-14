
import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import { db } from "./firebase.js";

// CREATE USER PROFILE
export async function createUserProfile(uid, data) {
  const fullName = data.fullName.trim();
  const websiteUsername = data.websiteUsername.trim();
  const gameUsername = data.gameUsername?.trim() || "";
  const phone = data.phone.trim();
  const email = data.email.trim().toLowerCase();
  const accountType = data.accountType;

  // Validate account type.
  if (!["lagos-life", "real-life", "both"].includes(accountType)) {
    throw new Error("Please select a valid account type.");
  }

  // Validate Lagos Life username when required.
  if (accountType !== "real-life" && !gameUsername) {
    throw new Error("Please enter your Lagos Life username.");
  }

  // Normalize usernames.
  const usernameKey = websiteUsername.toLowerCase();
  const gameUsernameKey = gameUsername.toLowerCase();

  // Firestore document references.
  const profileRef = doc(db, "users", uid);

  const usernameRef = doc(
    db,
    "usernames",
    usernameKey
  );

  const gameUsernameRef = gameUsername
    ? doc(db, "lagosLifeUsernames", gameUsernameKey)
    : null;

  // Create profile and reserve usernames together.
  return await runTransaction(db, async (transaction) => {

    // READ WEBSITE USERNAME.
    const usernameSnapshot = await transaction.get(usernameRef);

    if (usernameSnapshot.exists()) {
      throw new Error("That website username is already taken.");
    }

    // READ LAGOS LIFE USERNAME.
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

    // RESERVE WEBSITE USERNAME.
    transaction.set(usernameRef, {
      uid: uid,
      createdAt: serverTimestamp()
    });

    // RESERVE LAGOS LIFE USERNAME.
    if (gameUsernameRef) {
      transaction.set(gameUsernameRef, {
        uid: uid,
        createdAt: serverTimestamp()
      });
    }

    // SAVE USER PROFILE.
    transaction.set(profileRef, {
      uid: uid,
      fullName: fullName,
      websiteUsername: websiteUsername,
      gameUsername: gameUsername,
      accountType: accountType,
      phone: phone,
      email: email,
      profilePictureUrl: null,
      role: "user",
      decoratorStatus: "not_applied",
      createdAt: serverTimestamp()
    });

    return true;
  });
}

// GET USER PROFILE
export async function getUserProfile(uid) {
  const profileRef = doc(db, "users", uid);

  const snapshot = await getDoc(profileRef);

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data();
}
