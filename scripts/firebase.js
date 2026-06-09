import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.14.0/firebase-app.js';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/12.14.0/firebase-auth.js';
import {
  getFirestore,
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  limit,
  doc,
  getDoc
} from 'https://www.gstatic.com/firebasejs/12.14.0/firebase-firestore.js';

const firebaseConfig = {

};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export async function bootFirebase() {
  try {
    await signInAnonymously(auth);
    return { ok: true, mode: 'anonymous' };
  } catch (error) {
    console.warn('Anonymous auth failed. Falling back to demo mode.', error);
    return { ok: false, error };
  }
}

export function watchAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

export function watchRooms(callback, onError) {
  const roomsRef = collection(db, 'chatRooms');
  const roomsQuery = query(roomsRef, orderBy('lastMessageAt', 'desc'), limit(30));
  return onSnapshot(
    roomsQuery,
    (snapshot) => {
      const rooms = snapshot.docs.map((roomDoc) => ({ id: roomDoc.id, ...roomDoc.data() }));
      callback(rooms);
    },
    onError
  );
}

export function watchMessages(roomId, callback, onError) {
  const messagesRef = collection(db, 'chatRooms', roomId, 'messages');
  const messagesQuery = query(messagesRef, orderBy('createdAt', 'asc'), limit(100));
  return onSnapshot(
    messagesQuery,
    (snapshot) => {
      const messages = snapshot.docs.map((messageDoc) => ({
        id: messageDoc.id,
        ...messageDoc.data()
      }));
      callback(messages);
    },
    onError
  );
}

export async function sendMessage(roomId, payload) {
  const user = auth.currentUser;
  if (!user) throw new Error('Firebase user is not authenticated.');

  return addDoc(collection(db, 'chatRooms', roomId, 'messages'), {
    text: payload.text,
    senderId: user.uid,
    senderName: payload.senderName || 'Guest User',
    senderAvatar: payload.senderAvatar || 'G',
    createdAt: serverTimestamp()
  });
}

export async function getRoomMeta(roomId) {
  const roomRef = doc(db, 'chatRooms', roomId);
  const roomSnap = await getDoc(roomRef);
  if (!roomSnap.exists()) return null;
  return { id: roomSnap.id, ...roomSnap.data() };
}

export { auth, db };
