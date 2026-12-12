
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyCEXFjoX1YWtE-IgqctiEFVN6bPAwFORok",
  authDomain: "prime-vatar.firebaseapp.com",
  projectId: "prime-vatar",
  storageBucket: "prime-vatar.firebasestorage.app",
  messagingSenderId: "778750993726",
  appId: "1:778750993726:web:7ad8bd1c508261b4f9b86f",
  measurementId: "G-ESLTF70X22"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
  
