
import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import { db } from "./firebase.js";

const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const VALID_ACCOUNT_TYPES = [
  "lagos-life",
  "real-life",
  "both"
];

export async function createUserProfile(uid, data = {}) {
  if (!uid || typeof data !== "object") {
    throw new Error("Please check your registration details.");
  }

  const accountType = data.accountType;

  const fullName = String(data.fullName || "").trim();
  const websiteUsername = String(data.websiteUsername || "").trim();
  const gameUsername = String(data.gameUsername || "").trim();
  const phone = String(data.phone || "").trim();
  const email = String(data.email || "").trim().toLowerCase();

  if (!VALID_ACCOUNT_TYPES.includes(accountType)) {
    throw new Error("Please select a valid account type.");
  }

  // Real-Life accounts do not require a real name.
  if (accountType !== "real-life" && fullName.length < 2) {
    throw new Error("Please enter your real name.");
  }

  if (fullName.length > 80) {
    throw new Error("Your name is too long.");
  }

  if (!USERNAME_PATTERN.test(websiteUsername)) {
    throw new Error(
      "Your PRIME VATAR username must be 3–20 characters using letters, numbers or underscores."
    );
  }

  if (!phone || !/^\d{7,15}$/.test(phone)) {
    throw new Error("Please enter a valid phone number.");
  }

  if (!EMAIL_PATTERN.test(email)) {
    throw new Error("Please enter a valid email address.");
  }

  if (accountType !== "real-life" && !gameUsername) {
    throw new Error("Please enter your Lagos Life username.");
  }

  if (gameUsername.length > 40) {
    throw new Error("Your Lagos Life username is too long.");
  }

  const usernameKey = websiteUsername.toLowerCase();
  const gameUsernameKey = gameUsername.toLowerCase();

  const userRef = doc(db, "users", uid);
  const usernameRef = doc(db, "usernames", usernameKey);

  const gameUsernameRef = gameUsername
    ? doc(db, "lagosLifeUsernames", gameUsernameKey)
    : null;

  try {
    await runTransaction(db, async (transaction) => {
      const userSnapshot = await transaction.get(userRef);
      const usernameSnapshot = await transaction.get(usernameRef);

      if (userSnapshot.exists()) {
        throw new Error("A profile already exists for this account.");
      }

      if (usernameSnapshot.exists()) {
        throw new Error("That PRIME VATAR username is already taken.");
      }

      if (gameUsernameRef) {
        const gameSnapshot = await transaction.get(gameUsernameRef);

        if (gameSnapshot.exists()) {
          throw new Error("That Lagos Life username is already registered.");
        }
      }

      transaction.set(usernameRef, {
        uid,
        createdAt: serverTimestamp()
      });

      if (gameUsernameRef) {
        transaction.set(gameUsernameRef, {
          uid,
          createdAt: serverTimestamp()
        });
      }

      transaction.set(userRef, {
        uid,
        fullName: accountType === "real-life" ? "" : fullName,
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

  } catch (error) {
    if (
      error.message === "A profile already exists for this account." ||
      error.message === "That PRIME VATAR username is already taken." ||
      error.message === "That Lagos Life username is already registered."
    ) {
      throw error;
    }

    throw new Error("We couldn't save your profile. Please try again.");
  }
}

export async function getUserProfile(uid) {
  if (!uid) {
    throw new Error("User account could not be verified.");
  }

  try {
    const userRef = doc(db, "users", uid);
    const snapshot = await getDoc(userRef);

    if (!snapshot.exists()) {
      return null;
    }

    return snapshot.data();

  } catch (error) {
    throw new Error("We couldn't load your profile. Please try again.");
  }
}
