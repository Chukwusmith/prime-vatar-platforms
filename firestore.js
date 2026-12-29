
import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import { db } from "./firebase.js";

// =====================================
// PRIME VATAR FIRESTORE CONFIGURATION
// =====================================

const VALID_ACCOUNT_TYPES = [
  "lagos-life",
  "real-life",
  "both"
];

// Website usernames: letters, numbers, underscores and single spaces.
const WEBSITE_USERNAME_PATTERN =
  /^(?=.*[a-zA-Z0-9])[a-zA-Z0-9_]+( [a-zA-Z0-9_]+)*$/;

// Lagos Life game usernames: letters, numbers and underscores.
const GAME_USERNAME_PATTERN =
  /^[a-zA-Z0-9_]{3,20}$/;

// International phone numbers in E.164 format.
const PHONE_PATTERN =
  /^\+[1-9]\d{7,14}$/;

const EMAIL_PATTERN =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


// =====================================
// NORMALIZATION
// =====================================

function cleanText(value) {
  return typeof value === "string"
    ? value.trim().replace(/\s+/g, " ")
    : "";
}

function normalizeWebsiteUsername(value) {
  return cleanText(value);
}

function normalizeUsernameKey(value) {
  return normalizeWebsiteUsername(value).toLowerCase();
}

function normalizeGameUsername(value) {
  return typeof value === "string"
    ? value.trim()
    : "";
}

function normalizePhone(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.replace(/[\s()-]/g, "");
}

function normalizeEmail(value) {
  return typeof value === "string"
    ? value.trim().toLowerCase()
    : "";
}


// =====================================
// FIRESTORE ERROR HANDLING
// =====================================

function handleFirestoreError(error) {
  console.error("PRIME VATAR Firestore error:", error);

  if (
    error.code === "permission-denied" ||
    error.code === "unauthenticated"
  ) {
    throw new Error(
      "We could not save your profile. Please try again."
    );
  }

  if (error.code === "unavailable") {
    throw new Error(
      "Connection problem. Please check your internet and try again."
    );
  }

  throw new Error(
    "Something went wrong while saving your profile. Please try again."
  );
}


// =====================================
// CREATE USER PROFILE
// =====================================

export async function createUserProfile(uid, data = {}) {
  try {
    // ---------------------------------
    // BASIC VALIDATION
    // ---------------------------------

    if (
      typeof uid !== "string" ||
      !uid.trim() ||
      !data ||
      typeof data !== "object" ||
      Array.isArray(data)
    ) {
      throw new Error("Invalid registration information.");
    }

    const accountType = data.accountType;

    if (!VALID_ACCOUNT_TYPES.includes(accountType)) {
      throw new Error("Please select a valid account type.");
    }

    const isRealLife = accountType === "real-life";

    const fullName = cleanText(data.fullName);

    const websiteUsername =
      normalizeWebsiteUsername(data.websiteUsername);

    const gameUsername =
      normalizeGameUsername(data.gameUsername);

    const phone = normalizePhone(data.phone);

    const email = normalizeEmail(data.email);

    // ---------------------------------
    // FULL NAME
    // ---------------------------------

    if (!isRealLife) {
      if (fullName.length < 2 || fullName.length > 80) {
        throw new Error(
          "Please enter a valid full name."
        );
      }
    }

    // ---------------------------------
    // WEBSITE USERNAME
    // ---------------------------------

    if (
      websiteUsername.length < 3 ||
      websiteUsername.length > 20 ||
      !WEBSITE_USERNAME_PATTERN.test(websiteUsername)
    ) {
      throw new Error(
        "Your website username must contain 3–20 characters. Use letters, numbers, underscores or single spaces."
      );
    }

    // ---------------------------------
    // LAGOS LIFE GAME USERNAME
    // ---------------------------------

    if (!isRealLife) {
      if (!GAME_USERNAME_PATTERN.test(gameUsername)) {
        throw new Error(
          "Please enter a valid Lagos Life game username."
        );
      }
    }

    // ---------------------------------
    // INTERNATIONAL PHONE
    // ---------------------------------

    if (!PHONE_PATTERN.test(phone)) {
      throw new Error(
        "Please enter a valid international phone number with its country code, for example +2348012345678."
      );
    }

    // ---------------------------------
    // EMAIL
    // ---------------------------------

    if (!EMAIL_PATTERN.test(email)) {
      throw new Error(
        "Please enter a valid email address."
      );
    }

    // ---------------------------------
    // FIRESTORE REFERENCES
    // ---------------------------------

    const userRef = doc(db, "users", uid);

    const websiteUsernameKey =
      normalizeUsernameKey(websiteUsername);

    const websiteUsernameRef = doc(
      db,
      "websiteUsernames",
      websiteUsernameKey
    );

    let gameUsernameRef = null;

    if (!isRealLife) {
      gameUsernameRef = doc(
        db,
        "lagosLifeUsernames",
        gameUsername.toLowerCase()
      );
    }

    // ---------------------------------
    // PROFILE CREATION TRANSACTION
    // ---------------------------------

    await runTransaction(db, async (transaction) => {

      // READ DOCUMENTS BEFORE WRITING

      const userSnapshot =
        await transaction.get(userRef);

      const websiteUsernameSnapshot =
        await transaction.get(websiteUsernameRef);

      let gameUsernameSnapshot = null;

      if (gameUsernameRef) {
        gameUsernameSnapshot =
          await transaction.get(gameUsernameRef);
      }

      // ---------------------------------
      // DUPLICATE CHECKS
      // ---------------------------------

      if (userSnapshot.exists()) {
        throw new Error(
          "This user profile already exists."
        );
      }

      if (websiteUsernameSnapshot.exists()) {
        throw new Error(
          "This website username is already taken. Please choose another."
        );
      }

      if (
        gameUsernameSnapshot &&
        gameUsernameSnapshot.exists()
      ) {
        throw new Error(
          "This Lagos Life game username is already registered."
        );
      }

      // ---------------------------------
      // PROFILE DATA
      // ---------------------------------

      const profile = {
        uid,

        fullName: isRealLife ? "" : fullName,

        websiteUsername,

        gameUsername: isRealLife ? "" : gameUsername,

        accountType,

        phone,

        email,

        profilePictureUrl: null,

        role: "user",

        decoratorStatus: "not_applied",

        createdAt: serverTimestamp()
      };

      // ---------------------------------
      // SAVE USER PROFILE
      // ---------------------------------

      transaction.set(userRef, profile);

      // ---------------------------------
      // RESERVE WEBSITE USERNAME
      // ---------------------------------

      transaction.set(websiteUsernameRef, {
        uid,
        createdAt: serverTimestamp()
      });

      // ---------------------------------
      // RESERVE GAME USERNAME
      // ---------------------------------

      if (gameUsernameRef) {
        transaction.set(gameUsernameRef, {
          uid,
          createdAt: serverTimestamp()
        });
      }
    });

    return {
      success: true,
      uid,
      message: "Profile created successfully."
    };

  } catch (error) {

    if (
      error.message ===
        "This user profile already exists." ||
      error.message ===
        "This website username is already taken. Please choose another." ||
      error.message ===
        "This Lagos Life game username is already registered." ||
      error.message.startsWith("Please ") ||
      error.message.startsWith("Your ")
    ) {
      throw error;
    }

    handleFirestoreError(error);
  }
}


// =====================================
// GET USER PROFILE
// =====================================

export async function getUserProfile(uid) {
  try {
    if (typeof uid !== "string" || !uid.trim()) {
      throw new Error("Invalid user ID.");
    }

    const userRef = doc(db, "users", uid);

    const snapshot = await getDoc(userRef);

    if (!snapshot.exists()) {
      return null;
    }

    return {
      uid: snapshot.id,
      ...snapshot.data()
    };

  } catch (error) {
    handleFirestoreError(error);
  }
}
