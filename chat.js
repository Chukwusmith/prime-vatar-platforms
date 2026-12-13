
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

import { db } from "./firebase.js";

// Create or find a private conversation
export async function createConversation(currentUser, otherUser) {
  if (!currentUser?.uid || !otherUser?.uid) {
    throw new Error("Both users must be signed in.");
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

  const existing = await getDoc(conversationRef);

  if (existing.exists()) {
    const savedParticipants = existing.data().participants || [];

    if (
      savedParticipants.length !== 2 ||
      !savedParticipants.includes(currentUser.uid) ||
      !savedParticipants.includes(otherUser.uid)
    ) {
      throw new Error("Conversation access could not be verified.");
    }

    return conversationId;
  }

  await setDoc(conversationRef, {
    participants,
    createdAt: serverTimestamp(),
    createdBy: currentUser.uid
  });

  return conversationId;
}

// Send a private message
export async function sendMessage(conversationId, senderId, text) {
  const cleanText = text.trim();

  if (!conversationId || !senderId || !cleanText) {
    throw new Error("Please enter a message.");
  }

  if (cleanText.length > 2000) {
    throw new Error("Message is too long.");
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

  const participants = conversationSnapshot.data().participants || [];

  if (!participants.includes(senderId)) {
    throw new Error("You are not a participant in this conversation.");
  }

  const messagesRef = collection(
    db,
    "conversations",
    conversationId,
    "messages"
  );

  return await addDoc(messagesRef, {
    senderId,
    text: cleanText,
    createdAt: serverTimestamp()
  });
}

// Listen for private messages
export function listenToMessages(conversationId, callback) {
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

  return onSnapshot(messagesQuery, (snapshot) => {
    const messages = snapshot.docs.map((item) => ({
      id: item.id,
      ...item.data()
    }));

    callback(messages);
  });
}
