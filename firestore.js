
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
  const gameUsername = data.gameUsername.trim();
  const phone = data.phone.trim();
  const email = data.email.trim().toLowerCase();

  const usernameKey = websiteUsername.toLowerCase();

  const profileRef = doc(db, "users", uid);
  const usernameRef = doc(db, "usernames", usernameKey);

  return await runTransaction(db, async (transaction) => {
    const usernameSnapshot = await transaction.get(usernameRef);

    if (usernameSnapshot.exists()) {
      throw new Error("That website username is already taken.");
    }

    transaction.set(usernameRef, {
      uid: uid,
      createdAt: serverTimestamp()
    });

    transaction.set(profileRef, {
      uid: uid,
      fullName: fullName,
      websiteUsername: websiteUsername,
      gameUsername: gameUsername,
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

export async function getUserProfile(uid) {
  const profileRef = doc(db, "users", uid);
  const snapshot = await getDoc(profileRef);

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data();
  }
