import { collection, addDoc, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "./firebase";

// Ajouter une annonce
export const createAd = async (adData: any) => {
  const docRef = await addDoc(collection(db, "ads"), {
    ...adData,
    createdAt: new Date(),
  });
  return docRef.id;
};

// Modifier
export const updateAd = async (id: string, adData: any) => {
  const adRef = doc(db, "ads", id);
  await updateDoc(adRef, adData);
};

// ❌ Supprimer
export const deleteAd = async (id: string) => {
  const adRef = doc(db, "ads", id);
  await deleteDoc(adRef);
};
