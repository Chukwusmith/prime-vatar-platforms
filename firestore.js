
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
  if (typeof phone !== "string") return null;

  const cleaned = phone.trim().replace(/[\s()-]/g, "");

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
  if (
    typeof uid !== "string" ||
    !uid.trim() ||
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    throw new Error("Please check your registration details.");
  }

  const accountType = data.accountType;

  const fullName =
    typeof data.fullName === "string"
      ? data.fullName.trim()
      : "";

  const websiteUsername =
    typeof data.websiteUsername === "string"
      ? data.websiteUsername.trim()
      : "";

  const gameUsername =
    accountType === "real-life"
      ? ""
      : typeof data.gameUsername === "string"
        ? data.gameUsername.trim()
        : "";

  const phone = normalizePhone(data.phone);

  const email =
    typeof data.email === "string"
      ? data.email.trim().toLowerCase()
      : "";

  // ACCOUNT TYPE
  if (!VALID_ACCOUNT_TYPES.includes(accountType)) {
    throw new Error("Please select a valid account type.");
  }

  // FULL NAME
  if (accountType === "real-life" && fullName !== "") {
    throw new Error(
      "Real Life accounts do not require a full name here."
    );
  }

  if (
    accountType !== "real-life" &&
    (fullName.length < 2 || fullName.length > 80)
  ) {
    throw new Error(
      "Your full name must be between 2 and 80 characters."
    );
  }

  // WEBSITE USERNAME
  if (!USERNAME_PATTERN.test(websiteUsername)) {
    throw new Error(
      "Your PRIME VATAR username must contain 3–20 letters, numbers or underscores."
    );
  }

  // LAGOS LIFE USERNAME
  if (
    accountType !== "real-life" &&
    !USERNAME_PATTERN.test(gameUsername)
  ) {
    throw new Error(
      "Your Lagos Life username must contain 3–20 letters, numbers or underscores."
    );
  }

  // PHONE
  if (!phone) {
    throw new Error(
      "Please enter a valid Nigerian mobile phone number."
    );
  }

  // EMAIL
  if (!EMAIL_PATTERN.test(email)) {
    throw new Error("Please enter a valid email address.");
  }

  const usernameKey = websiteUsername.toLowerCase();
  const gameUsernameKey = gameUsername.toLowerCase();

  const userRef = doc(db, "users", uid);

  const usernameRef = doc(
    db,
    "usernames",
    usernameKey
  );

  const gameUsernameRef = gameUsername
    ? doc(db, "lagosLifeUsernames", gameUsernameKey)
    : null;

  try {
    await runTransaction(db, async (transaction) => {
      // READ ALL DOCUMENTS BEFORE WRITING
      const userSnapshot = await transaction.get(userRef);
      const usernameSnapshot = await transaction.get(usernameRef);

      let gameSnapshot = null;

      if (gameUsernameRef) {
        gameSnapshot = await transaction.get(gameUsernameRef);
      }

      // EXISTING PROFILE
      if (userSnapshot.exists()) {
        throw new Error(
          "A profile already exists for this account."
        );
      }

      // EXISTING WEBSITE USERNAME
      if (usernameSnapshot.exists()) {
        throw new Error(
          "That PRIME VATAR username is already taken."
        );
      }

      // EXISTING GAME USERNAME
      if (gameSnapshot?.exists()) {
        throw new Error(
          "That Lagos Life username is already registered."
        );
      }

      const profileData = {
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
      };

      // RESERVE WEBSITE USERNAME
      transaction.set(usernameRef, {
        uid,
        createdAt: serverTimestamp()
      });

      // RESERVE GAME USERNAME
      if (gameUsernameRef) {
        transaction.set(gameUsernameRef, {
          uid,
          createdAt: serverTimestamp()
        });
      }

      // CREATE PROFILE
      transaction.set(userRef, profileData);
    });

    return true;

  } catch (error) {
    const knownErrors = [
      "A profile already exists for this account.",
      "That PRIME VATAR username is already taken.",
      "That Lagos Life username is already registered."
    ];

    if (knownErrors.includes(error?.message)) {
      throw error;
    }

    console.error(
      "PRIME VATAR profile creation error:",
      error
    );

    // FRIENDLY FIREBASE ERRORS
    if (error?.code === "permission-denied") {
      throw new Error(
        "Registration was blocked by Firebase security rules. Please check your details or contact support."
      );
    }

    if (error?.code === "unavailable") {
      throw new Error(
        "Connection problem. Please check your internet and try again."
      );
    }

    if (error?.code === "already-exists") {
      throw new Error(
        "Some registration information is already in use."
      );
    }

    throw new Error(
      "We couldn't save your profile. Please try again."
    );
  }
}

// GET USER PROFILE
export async function getUserProfile(uid) {
  if (typeof uid !== "string" || !uid.trim()) {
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
    console.error(
      "PRIME VATAR profile loading error:",
      error
    );

    throw new Error(
      "We couldn't load your profile. Please try again."
    );
  }
}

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
  if (typeof phone !== "string") {
    return null;
  }

  const cleaned = phone.trim().replace(/[\s()-]/g, "");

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
  if (
    typeof uid !== "string" ||
    !uid.trim() ||
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    throw new Error("Please check your registration details.");
  }

  const accountType = data.accountType;

  const fullName =
    typeof data.fullName === "string"
      ? data.fullName.trim()
      : "";

  const websiteUsername =
    typeof data.websiteUsername === "string"
      ? data.websiteUsername.trim()
      : "";

  const gameUsername =
    accountType === "real-life"
      ? ""
      : typeof data.gameUsername === "string"
        ? data.gameUsername.trim()
        : "";

  const phone = normalizePhone(data.phone);

  const email =
    typeof data.email === "string"
      ? data.email.trim().toLowerCase()
      : "";

  // ACCOUNT TYPE
  if (!VALID_ACCOUNT_TYPES.includes(accountType)) {
    throw new Error("Please select a valid account type.");
  }

  // FULL NAME
  if (accountType !== "real-life") {
    if (fullName.length < 2 || fullName.length > 80) {
      throw new Error(
        "Your full name must be between 2 and 80 characters."
      );
    }
  }

  // WEBSITE USERNAME
  if (!USERNAME_PATTERN.test(websiteUsername)) {
    throw new Error(
      "Your PRIME VATAR username must contain 3–20 letters, numbers or underscores."
    );
  }

  // LAGOS LIFE USERNAME
  if (accountType !== "real-life") {
    if (!USERNAME_PATTERN.test(gameUsername)) {
      throw new Error(
        "Your Lagos Life username must contain 3–20 letters, numbers or underscores."
      );
    }
  }

  // PHONE NUMBER
  if (!phone) {
    throw new Error(
      "Please enter a valid Nigerian mobile phone number."
    );
  }

  // EMAIL
  if (!EMAIL_PATTERN.test(email)) {
    throw new Error("Please enter a valid email address.");
  }

  const usernameKey = websiteUsername.toLowerCase();
  const gameUsernameKey = gameUsername.toLowerCase();

  const userRef = doc(db, "users", uid);

  const usernameRef = doc(
    db,
    "usernames",
    usernameKey
  );

  const gameUsernameRef = gameUsername
    ? doc(db, "lagosLifeUsernames", gameUsernameKey)
    : null;

  try {
    await runTransaction(db, async (transaction) => {
      // READ ALL DOCUMENTS BEFORE WRITING
      const userSnapshot = await transaction.get(userRef);
      const usernameSnapshot = await transaction.get(usernameRef);

      let gameSnapshot = null;

      if (gameUsernameRef) {
        gameSnapshot = await transaction.get(gameUsernameRef);
      }

      // CHECK EXISTING PROFILE
      if (userSnapshot.exists()) {
        throw new Error(
          "A profile already exists for this account."
        );
      }

      // CHECK WEBSITE USERNAME
      if (usernameSnapshot.exists()) {
        throw new Error(
          "That PRIME VATAR username is already taken."
        );
      }

      // CHECK LAGOS LIFE USERNAME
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

      // RESERVE WEBSITE USERNAME
      transaction.set(usernameRef, {
        uid,
        createdAt: serverTimestamp()
      });

      // RESERVE LAGOS LIFE USERNAME WHEN REQUIRED
      if (gameUsernameRef) {
        transaction.set(gameUsernameRef, {
          uid,
          createdAt: serverTimestamp()
        });
      }

      // CREATE USER PROFILE
      transaction.set(userRef, profileData);
    });

    return true;

  } catch (error) {
    const knownErrors = [
      "A profile already exists for this account.",
      "That PRIME VATAR username is already taken.",
      "That Lagos Life username is already registered."
    ];

    if (knownErrors.includes(error?.message)) {
      throw error;
    }

    console.error(
      "PRIME VATAR profile creation error:",
      error
    );

    throw new Error(
      "We couldn't save your profile. Please try again."
    );
  }
}

// GET USER PROFILE
export async function getUserProfile(uid) {
  if (typeof uid !== "string" || !uid.trim()) {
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
    console.error(
      "PRIME VATAR profile loading error:",
      error
    );

    throw new Error(
      "We couldn't load your profile. Please try again."
    );
  }
}
