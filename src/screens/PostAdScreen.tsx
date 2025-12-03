// src/screens/PostAdScreen.tsx
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet, ScrollView, ImageBackground, KeyboardAvoidingView, Platform, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { createAd } from "../services/adsService";

export default function PostAdScreen({ navigation }: any) {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null); // Uri de l'image choisie
  const [submitting, setSubmitting] = useState(false);

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission requise", "Autoriser l'accès à la galerie");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
    });

    if (!result.canceled) {
      // @ts-ignore
      setImageUri(result.assets[0].uri); // Expo SDK 49+ retourne result.assets
    }
  };

  const onSubmit = async () => {
    if (!title || !price || !imageUri) {
      alert("Remplir tous les champs !");
      return;
    }

    setSubmitting(true);
    try {
      const adData = {
        title,
        price: Number(price),
        type: "vente",
        location: { lat: 36.8, lng: 10.18, address: "Tunis" },
        photos: [imageUri],
        ownerId: "TODO_USER_ID"
      };
      const id = await createAd(adData);
      alert("Annonce créée: " + id);
      navigation.goBack();
    } catch (e: any) {
      alert(e.message || "Erreur");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ImageBackground
      source={{ uri: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1350&q=80" }}
      style={styles.background}
      blurRadius={3}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.card}>
            <Text style={styles.title}>Poster une annonce</Text>

            <TextInput
              placeholder="Titre"
              value={title}
              onChangeText={setTitle}
              style={styles.input}
            />
            <TextInput
              placeholder="Prix"
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
              style={styles.input}
            />

            <TouchableOpacity style={styles.pickButton} onPress={pickImage}>
              <Text style={styles.pickButtonText}>Choisir une photo</Text>
            </TouchableOpacity>

            {imageUri && (
              <Image
                source={{ uri: imageUri }}
                style={styles.imagePreview}
                resizeMode="cover"
              />
            )}

            <TouchableOpacity
              style={[styles.button, submitting && { backgroundColor: "#aaa" }]}
              onPress={onSubmit}
              disabled={submitting}
            >
              <Text style={styles.buttonText}>{submitting ? "Envoi..." : "Publier"}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  container: { flex: 1, justifyContent: "center", padding: 20 },
  scrollContainer: { flexGrow: 1, justifyContent: "center" },
  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 16,
    padding: 24,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    elevation: 5,
  },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, color: "#333", textAlign: "center" },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  pickButton: {
    backgroundColor: "#4e8cff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: "center",
  },
  pickButtonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  imagePreview: { width: "100%", height: 200, borderRadius: 10, marginBottom: 15, marginTop: 10 },
  button: { backgroundColor: "#4e8cff", paddingVertical: 14, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
