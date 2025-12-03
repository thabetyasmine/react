import { db } from "./firebase";
import { collection, addDoc, query, where, getDocs } from "firebase/firestore";

export const getOrCreateConversation = async (userId: string, otherId: string) => {
  const q = query(
    collection(db, "conversations"),
    where("members", "array-contains", userId)
  );

  const snap = await getDocs(q);

  // نلقاو conversation بيناتهم
  for (let doc of snap.docs) {
    const data = doc.data();
    if (data.members.includes(otherId)) {
      return doc.id; 
    }
  }

  // ما فماش → نعمل واحد جديد
  const newConv = await addDoc(collection(db, "conversations"), {
    members: [userId, otherId],
    createdAt: Date.now(),
  });

  return newConv.id;
};
