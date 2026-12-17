
import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import { db } from "./firebase.js";

// USERNAME RULES
const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;

const VALID_ACCOUNT_TYPES = [
  "lagos-life",
  "real-life",
  "both"
];

// CREATE USER PROFILE
export async function createUserProfile(uid, data) {
  if (!uid || !data || typeof data !== "object") {
    throw new Error("Invalid registration information.");
  }

  // CLEAN INPUTS
  const fullName = String(data.fullName || "").trim();
  const websiteUsername = String(data.websiteUsername || "").trim();
  const gameUsername = String(data.gameUsername || "").trim();
  const phone = String(data.phone || "").trim();
  const email = String(data.email || "").trim().toLowerCase();
  const accountType = data.accountType;

  // REQUIRED FIELDS
  if (!fullName || !websiteUsername || !phone || !email) {
    throw new Error("Please complete all required fields.");
  }

  // NAME VALIDATION
  if (fullName.length < 2 || fullName.length > 80) {
    throw new Error("Please enter a valid full name.");
  }

  // WEBSITE USERNAME VALIDATION
  if (!USERNAME_PATTERN.test(websiteUsername)) {
    throw new Error(
      "Your PRIME VATAR username must contain 3–20 letters, numbers or underscores."
    );
  }

  // EMAIL VALIDATION
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    throw new Error("Please enter a valid email address.");
  }

  // PHONE VALIDATION
  const phoneDigits = phone.replace(/\D/g, "");

  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    throw new Error("Please enter a valid phone number.");
  }

  // ACCOUNT TYPE VALIDATION
  if (!VALID_ACCOUNT_TYPES.includes(accountType)) {
    throw new Error("Please select a valid account type.");
  }

  // LAGOS LIFE USERNAME VALIDATION
  if (accountType !== "real-life" && !gameUsername) {
    throw new Error("Please enter your Lagos Life username.");
  }

  if (gameUsername.length > 40) {
    throw new Error("Your Lagos Life username is too long.");
  }

  // NORMALIZE USERNAME DOCUMENT IDs
  const usernameKey = websiteUsername.toLowerCase();
  const gameUsernameKey = gameUsername.toLowerCase();

  // FIRESTORE REFERENCES
  const profileRef = doc(db, "users", uid);

  const usernameRef = doc(
    db,
    "usernames",
    usernameKey
  );

  const gameUsernameRef = gameUsername
    ? doc(db, "lagosLifeUsernames", gameUsernameKey)
    : null;

  try {
    // CREATE PROFILE AND RESERVE USERNAMES ATOMICALLY
    await runTransaction(db, async (transaction) => {

      // CHECK EXISTING PROFILE
      const profileSnapshot = await transaction.get(profileRef);

      if (profileSnapshot.exists()) {
        throw new Error("A profile already exists for this account.");
      }

      // CHECK WEBSITE USERNAME
      const usernameSnapshot = await transaction.get(usernameRef);

      if (usernameSnapshot.exists()) {
        throw new Error("That PRIME VATAR username is already taken.");
      }

      // CHECK LAGOS LIFE USERNAME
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

      // RESERVE WEBSITE USERNAME
      transaction.set(usernameRef, {
        uid,
        createdAt: serverTimestamp()
      });

      // RESERVE LAGOS LIFE USERNAME
      if (gameUsernameRef) {
        transaction.set(gameUsernameRef, {
          uid,
          createdAt: serverTimestamp()
        });
      }

      // CREATE USER PROFILE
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

  } catch (error) {

    // KEEP OUR OWN VALIDATION MESSAGES
    if (!error.code) {
      throw error;
    }

    // HIDE INTERNAL FIREBASE ERROR DETAILS
    throw new Error(
      "We couldn't save your profile. Please try again."
    );
  }
}

// GET USER PROFILE
export async function getUserProfile(uid) {
  if (!uid) {
    throw new Error("A valid user ID is required.");
  }

  try {
    const profileRef = doc(db, "users", uid);
    const snapshot = await getDoc(profileRef);

    if (!snapshot.exists()) {
      return null;
    }

    return snapshot.data();

  } catch (error) {
    throw new Error(
      "Unable to load your account information. Please try again."
    );
  }
}
