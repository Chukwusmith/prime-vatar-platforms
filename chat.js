
import {
  collection,
  doc,
  setDoc,
  getDoc,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import { db, auth } from "./firebase.js";

// VERIFY SIGNED-IN USER
function getSignedInUser() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in to continue.");
  }

  return user;
}

// CREATE OR FIND PRIVATE CONVERSATION
export async function createConversation(currentUser, otherUser) {
  const signedInUser = getSignedInUser();

  if (
    !currentUser?.uid ||
    !otherUser?.uid ||
    currentUser.uid !== signedInUser.uid
  ) {
    throw new Error("Please check the conversation details.");
  }

  if (currentUser.uid === otherUser.uid) {
    throw new Error("You cannot chat with yourself.");
  }

  const participants = [
    currentUser.uid,
    otherUser.uid
  ].sort();

  const conversationId = participants.join("_");

  const conversationRef = doc(
    db,
    "conversations",
    conversationId
  );

  try {
    await setDoc(conversationRef, {
      participants,
      createdAt: serverTimestamp(),
      createdBy: signedInUser.uid
    });

    return conversationId;

  } catch (error) {
    // If creation fails, check whether it already exists.
    const existing = await getDoc(conversationRef);

    if (existing.exists()) {
      const savedParticipants =
        existing.data().participants || [];

      if (
        savedParticipants.length === 2 &&
        savedParticipants.includes(signedInUser.uid) &&
        savedParticipants.includes(otherUser.uid)
      ) {
        return conversationId;
      }
    }

    throw new Error("Unable to start this conversation. Please try again.");
  }
}

// SEND PRIVATE MESSAGE
export async function sendMessage(conversationId, senderId, text) {
  const signedInUser = getSignedInUser();

  if (
    !conversationId ||
    typeof senderId !== "string" ||
    senderId !== signedInUser.uid
  ) {
    throw new Error("Message sender could not be verified.");
  }

  if (typeof text !== "string") {
    throw new Error("Please enter a valid message.");
  }

  const cleanText = text.trim();

  if (!cleanText) {
    throw new Error("Please enter a message.");
  }

  if (cleanText.length > 2000) {
    throw new Error("Message is too long. Maximum 2,000 characters.");
  }

  const conversationRef = doc(
    db,
    "conversations",
    conversationId
  );

  const conversationSnapshot = await getDoc(conversationRef);

  if (!conversationSnapshot.exists()) {
    throw new Error("Conversation not found.");
  }

  const participants =
    conversationSnapshot.data().participants || [];

  if (!participants.includes(signedInUser.uid)) {
    throw new Error("You are not a participant in this conversation.");
  }

  const messagesRef = collection(
    db,
    "conversations",
    conversationId,
    "messages"
  );

  return await addDoc(messagesRef, {
    senderId: signedInUser.uid,
    text: cleanText,
    createdAt: serverTimestamp()
  });
}

// LISTEN TO PRIVATE MESSAGES
export function listenToMessages(conversationId, callback, onError) {
  const signedInUser = getSignedInUser();

  if (
    typeof conversationId !== "string" ||
    !conversationId.trim() ||
    typeof callback !== "function"
  ) {
    throw new Error("Invalid conversation details.");
  }

  const messagesRef = collection(
    db,
    "conversations",
    conversationId,
    "messages"
  );

  const messagesQuery = query(
    messagesRef,
    orderBy("createdAt", "asc")
  );

  return onSnapshot(
    messagesQuery,
    (snapshot) => {
      callback(
        snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data()
        }))
      );
    },
    (error) => {
      if (typeof onError === "function") {
        onError(error);
      } else {
        console.error("Private messaging error:", error);
      }
    }
  );
}
