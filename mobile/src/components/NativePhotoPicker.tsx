import React, { useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { colors, radius } from "../theme/tokens";

export function NativePhotoPicker({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (dataUrl: string) => void;
  error?: string;
}) {
  const [busy, setBusy] = useState(false);

  async function pickFromCamera() {
    setBusy(true);
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          "Camera Permission",
          "Allow camera access in Settings to capture student onboarding photos."
        );
        return;
      }
      const res = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        cameraType: ImagePicker.CameraType.front,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.65,
        base64: true,
      });
      if (!res.canceled && res.assets[0]?.base64) {
        onChange(`data:image/jpeg;base64,${res.assets[0].base64}`);
      }
    } finally {
      setBusy(false);
    }
  }

  async function pickFromLibrary() {
    setBusy(true);
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          "Photos Permission",
          "Allow gallery access to select a student photo."
        );
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.65,
        base64: true,
      });
      if (!res.canceled && res.assets[0]?.base64) {
        onChange(`data:image/jpeg;base64,${res.assets[0].base64}`);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>
        Student Passport / Live Photo{" "}
        <Text style={{ color: colors.dangerText }}>*</Text>
      </Text>

      <View style={[styles.box, error ? { borderColor: "#DC2626" } : null]}>
        <View style={styles.previewFrame}>
          {value ? (
            <Image source={{ uri: value }} style={styles.previewImg} />
          ) : (
            <Feather name="user" size={28} color={colors.textMuted} />
          )}
        </View>

        <View style={styles.btnCol}>
          <Pressable
            disabled={busy}
            onPress={pickFromCamera}
            style={styles.camBtn}
          >
            <Feather name="camera" size={15} color="#FFFFFF" />
            <Text style={styles.camBtnText}>Take Photo</Text>
          </Pressable>

          <Pressable
            disabled={busy}
            onPress={pickFromLibrary}
            style={styles.galBtn}
          >
            <Feather name="image" size={15} color={colors.navy} />
            <Text style={styles.galBtnText}>Choose Gallery</Text>
          </Pressable>

          {value ? (
            <Pressable onPress={() => onChange("")} style={styles.removeBtn}>
              <Text style={styles.removeText}>Remove Photo</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 16 },
  label: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: colors.textSecondary,
    marginBottom: 8,
  },
  box: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    padding: 14,
  },
  previewFrame: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  previewImg: { width: "100%", height: "100%" },
  btnCol: { flex: 1, gap: 8 },
  camBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.navy,
    borderRadius: radius.sm,
    paddingVertical: 9,
  },
  camBtnText: { fontSize: 12.5, fontWeight: "600", color: "#FFFFFF" },
  galBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
    paddingVertical: 8,
  },
  galBtnText: { fontSize: 12.5, fontWeight: "600", color: colors.navy },
  removeBtn: { alignItems: "center", paddingVertical: 2 },
  removeText: { fontSize: 11.5, fontWeight: "600", color: colors.dangerText },
  errorText: {
    marginTop: 4,
    fontSize: 12,
    color: colors.dangerText,
    fontWeight: "500",
  },
});
