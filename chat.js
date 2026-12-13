
import {
  collection,
  doc,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  getDoc
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import { db } from "./firebase.js";

// Create or find a private conversation
export async function createConversation(currentUser, otherUser) {
  if (!currentUser?.uid || !otherUser?.uid) {
    throw new Error("Both users must be signed in.");
  }

  if (currentUser.uid === otherUser.uid) {
    throw new Error("You cannot start a conversation with yourself.");
  }

  const conversationId = [
    currentUser.uid,
    otherUser.uid
  ].sort().join("_");

  const conversationRef = doc(
    db,
    "conversations",
    conversationId
  );

  const existing = await getDoc(conversationRef);

  if (existing.exists()) {
    return conversationId;
  }

  // Creation remains disabled until secure Firestore
  // participant rules are configured.
  throw new Error(
    "Conversation creation is not enabled yet. Security setup is required."
  );
}

// Send a private message
export async function sendMessage(
  conversationId,
  senderId,
  text
) {
  const cleanText = text.trim();

  if (!conversationId || !senderId || !cleanText) {
    throw new Error("Please enter a message.");
  }

  if (cleanText.length > 2000) {
    throw new Error("Message is too long.");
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

// Listen for messages in a conversation
export function listenToMessages(
  conversationId,
  callback
) {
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
  
