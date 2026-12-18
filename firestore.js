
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

// NORMALIZE NIGERIAN PHONE NUMBERS
function normalizePhone(phone) {
  const cleaned = String(phone || "").replace(/[\s()-]/g, "");

  if (/^0(?:70|80|81|90|91)\d{8}$/.test(cleaned)) {
    return "+234" + cleaned.slice(1);
  }

  if (/^\+234(?:70|80|81|90|91)\d{8}$/.test(cleaned)) {
    return cleaned;
  }

  return null;
}

// CREATE USER PROFILE
export async function createUserProfile(uid, data = {}) {
  if (!uid || !data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Please check your registration details.");
  }

  const accountType = data.accountType;

  const fullName = String(data.fullName || "").trim();
  const websiteUsername = String(data.websiteUsername || "").trim();
  const gameUsername =
    accountType === "real-life"
      ? ""
      : String(data.gameUsername || "").trim();

  const phone = normalizePhone(data.phone);
  const email = String(data.email || "").trim().toLowerCase();

  if (!VALID_ACCOUNT_TYPES.includes(accountType)) {
    throw new Error("Please select a valid account type.");
  }

  if (accountType !== "real-life" && fullName.length < 2) {
    throw new Error("Please enter your real name.");
  }

  if (fullName.length > 80) {
    throw new Error("Your name is too long.");
  }

  if (!USERNAME_PATTERN.test(websiteUsername)) {
    throw new Error("Please enter a valid PRIME VATAR username.");
  }

  if (!phone) {
    throw new Error("Please enter a valid Nigerian mobile phone number.");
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

      let gameSnapshot = null;

      if (gameUsernameRef) {
        gameSnapshot = await transaction.get(gameUsernameRef);
      }

      if (userSnapshot.exists()) {
        throw new Error(
          "A profile already exists for this account."
        );
      }

      if (usernameSnapshot.exists()) {
        throw new Error(
          "That PRIME VATAR username is already taken."
        );
      }

      if (gameSnapshot?.exists()) {
        throw new Error(
          "That Lagos Life username is already registered."
        );
      }

      const profileData = {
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
      };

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

      transaction.set(userRef, profileData);
    });

    return true;

  } catch (error) {
    const knownErrors = [
      "A profile already exists for this account.",
      "That PRIME VATAR username is already taken.",
      "That Lagos Life username is already registered."
    ];

    if (knownErrors.includes(error.message)) {
      throw error;
    }

    console.error("PRIME VATAR profile creation error:", error);

    throw new Error(
      "We couldn't save your profile. Please try again."
    );
  }
}

// GET USER PROFILE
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
    console.error("PRIME VATAR profile loading error:", error);

    throw new Error(
      "We couldn't load your profile. Please try again."
    );
  }
}
