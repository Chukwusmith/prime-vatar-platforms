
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
    currentUser.uid !== signedInUser.uid ||
    typeof otherUser.uid !== "string"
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
    // CHECK WHETHER CONVERSATION ALREADY EXISTS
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

      throw new Error("Conversation details could not be verified.");
    }

    // CREATE NEW CONVERSATION
    await setDoc(conversationRef, {
      participants,
      createdAt: serverTimestamp(),
      createdBy: signedInUser.uid
    });

    return conversationId;

  } catch (error) {
    // CHECK AGAIN IN CASE ANOTHER REQUEST CREATED IT
    try {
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
    } catch (checkError) {
      console.error(
        "Conversation verification failed:",
        checkError
      );
    }

    if (
      error.message ===
      "Conversation details could not be verified."
    ) {
      throw error;
    }

    console.error("Conversation creation error:", error);

    throw new Error(
      "Unable to start this conversation. Please try again."
    );
  }
}

// SEND PRIVATE MESSAGE
export async function sendMessage(conversationId, senderId, text) {
  const signedInUser = getSignedInUser();

  if (
    typeof conversationId !== "string" ||
    !conversationId.trim() ||
    typeof senderId !== "string" ||
    senderId !== signedInUser.uid
  ) {
    throw new Error("Message sender could not be verified.");
  }

  if (typeof text !== "string") {
    throw new Error("Please enter a valid message.");
  }

  const cleanMessage = text.trim();

  if (!cleanMessage) {
    throw new Error("Please enter a message.");
  }

  if (cleanMessage.length > 2000) {
    throw new Error(
      "Message is too long. Maximum 2,000 characters."
    );
  }

  const conversationRef = doc(
    db,
    "conversations",
    conversationId
  );

  try {
    const conversationSnapshot = await getDoc(conversationRef);

    if (!conversationSnapshot.exists()) {
      throw new Error("Conversation not found.");
    }

    const participants =
      conversationSnapshot.data().participants || [];

    if (!participants.includes(signedInUser.uid)) {
      throw new Error(
        "You are not a participant in this conversation."
      );
    }

    const messagesRef = collection(
      db,
      "conversations",
      conversationId,
      "messages"
    );

    return await addDoc(messagesRef, {
      senderId: signedInUser.uid,
      text: cleanMessage,
      createdAt: serverTimestamp()
    });

  } catch (error) {
    if (
      error.message === "Conversation not found." ||
      error.message === "You are not a participant in this conversation."
    ) {
      throw error;
    }

    console.error("Message sending error:", error);

    throw new Error(
      "Unable to send your message. Please try again."
    );
  }
}

// LISTEN TO PRIVATE MESSAGES
export function listenToMessages(
  conversationId,
  callback,
  onError
) {
  getSignedInUser();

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
      console.error(
        "Private messaging error:",
        error
      );

      if (typeof onError === "function") {
        onError(error);
      }
    }
  );
}
