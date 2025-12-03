import { collection, addDoc, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

export const sendMessage = async (chatId: string, messageData: any) => {
  await addDoc(collection(db, "chats", chatId, "messages"), {
    ...messageData,
    createdAt: new Date(),
  });
};

export const listenMessages = (chatId: string, callback: any) => {
  const q = query(
    collection(db, "chats", chatId, "messages"),
    orderBy("createdAt", "asc")
  );
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
};
