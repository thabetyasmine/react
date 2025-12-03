import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
} from "react-native";
import { collection, query, orderBy, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import { Ionicons } from "@expo/vector-icons";
import { getAuth, onAuthStateChanged } from "firebase/auth";

type AdType = {
  id: string;
  title: string;
  price: number;
  photos?: string[];
  ownerId: string;
  favoris?: string[];
};

export default function HomeScreen({ navigation }: any) {
  const [ads, setAds] = useState<AdType[]>([]);
  const [favorites, setFavorites] = useState<AdType[]>([]);
  const [myAds, setMyAds] = useState<AdType[]>([]);
  const [tab, setTab] = useState<"all" | "favorites" | "profile">("all");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [maxPrice, setMaxPrice] = useState<string>("");

  // Récupérer l'utilisateur connecté
  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) setCurrentUserId(user.uid);
      else setCurrentUserId(null);
    });
    return () => unsubscribe();
  }, []);

  // Récupération des annonces **après que currentUserId soit défini**
  useEffect(() => {
    if (!currentUserId) return;

    const q = query(collection(db, "ads"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const allAds = snap.docs.map(d => ({ id: d.id, ...d.data() } as AdType));
      setAds(allAds);
      setFavorites(allAds.filter(a => a.favoris?.includes(currentUserId)));
      setMyAds(allAds.filter(a => a.ownerId === currentUserId));
    });

    return () => unsub();
  }, [currentUserId]);

  // Actions
  const handleEdit = (ad: AdType) => navigation.navigate("PostAd", { ad });
  const handleChat = (ad: AdType) => {
    if (!currentUserId) return;
    navigation.navigate("ChatScreen", { receiverId: ad.ownerId });
  };

  const toggleFavorite = async (ad: AdType) => {
    if (!currentUserId) return;
    const adRef = doc(db, "ads", ad.id);
    const isFav = ad.favoris?.includes(currentUserId);
    try {
      await updateDoc(adRef, {
        favoris: isFav
          ? ad.favoris?.filter(uid => uid !== currentUserId)
          : [...(ad.favoris || []), currentUserId],
      });
    } catch (err: any) {
      console.log(err.message);
    }
  };

  const renderAd = ({ item }: { item: AdType }) => {
    const isFavorite = item.favoris?.includes(currentUserId || "");

    return (
      <View style={styles.card}>
        {item.photos && <Image source={{ uri: item.photos[0] }} style={styles.image} />}
        <TouchableOpacity style={styles.favoriteIcon} onPress={() => toggleFavorite(item)}>
          <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={24} color="#e74c3c" />
        </TouchableOpacity>

        <View style={styles.info}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.price}>{item.price} TND</Text>

          <View style={styles.iconButtons}>
            {tab === "profile" && (
              <TouchableOpacity onPress={() => handleEdit(item)}>
                <Ionicons name="create-outline" size={24} color="#f0ad4e" />
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => handleChat(item)}>
              <Ionicons name="chatbubble-outline" size={24} color="#4CAF50" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  if (currentUserId === null) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Chargement...</Text>
      </SafeAreaView>
    );
  }

  // Choix des données selon l'onglet
  let dataToShow: AdType[] = [];
  if (tab === "all") dataToShow = ads;
  else if (tab === "favorites") dataToShow = favorites;
  else if (tab === "profile") dataToShow = myAds;

  // Filtrer selon maxPrice
  if (maxPrice) {
    const max = parseFloat(maxPrice);
    dataToShow = dataToShow.filter(ad => ad.price <= max);
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.tabs}>
        <TouchableOpacity onPress={() => setTab("all")}>
          <Text style={styles.tabText}>Annonces</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setTab("favorites")}>
          <Text style={styles.tabText}>Favoris</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setTab("profile")}>
          <Text style={styles.tabText}>Profil</Text>
        </TouchableOpacity>
      </View>

      {/* Filtre prix max */}
      {tab !== "profile" && (
        <View style={styles.filterContainer}>
          <TextInput
            style={styles.priceInput}
            placeholder="Prix max"
            keyboardType="numeric"
            value={maxPrice}
            onChangeText={setMaxPrice}
          />
        </View>
      )}

      {/* Bouton Ajouter une annonce uniquement dans Profil */}
      {tab === "profile" && (
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate("PostAd")}
        >
          <Text style={styles.addButtonText}>+ Ajouter une annonce</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={dataToShow}
        keyExtractor={item => item.id}
        renderItem={renderAd}
        contentContainerStyle={{ padding: 10 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: "row", justifyContent: "space-around", paddingVertical: 10, borderBottomWidth: 1, borderColor: "#ccc", backgroundColor: "#f9f9f9" },
  tabText: { fontWeight: "bold", fontSize: 16, color: "#333" },
  filterContainer: { paddingHorizontal: 10, marginVertical: 10 },
  priceInput: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, paddingHorizontal: 10 },
  addButton: { backgroundColor: "#4e8cff", paddingVertical: 10, paddingHorizontal: 15, borderRadius: 8, margin: 10, alignItems: "center" },
  addButtonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  card: { marginBottom: 15, borderRadius: 10, overflow: "hidden", borderWidth: 1, borderColor: "#ddd", backgroundColor: "#fff", position: "relative" },
  image: { width: "100%", height: 200 },
  favoriteIcon: { position: "absolute", top: 10, right: 10, zIndex: 10, backgroundColor: "rgba(255,255,255,0.7)", borderRadius: 20, padding: 4 },
  info: { padding: 10 },
  title: { fontWeight: "bold", fontSize: 16 },
  price: { color: "#4e8cff", fontSize: 14, fontWeight: "bold", marginVertical: 8 },
  iconButtons: { flexDirection: "row", justifyContent: "flex-end", gap: 15 },
});
