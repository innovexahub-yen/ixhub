import { useEffect, useState } from "react";
import { Alert, Keyboard, Linking, Platform } from "react-native";

export function useKeyboardHeight(): number {
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setHeight(e.endCoordinates?.height || 0);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return height;
}

export async function safeOpenUrl(url: string, label = "link"): Promise<void> {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert("Cannot Open", `No app is available to open this ${label}.`);
  }
}

export function extractDriveThumbnail(url: string): string | null {
  if (!url) return null;
  if (url.startsWith("data:image")) return url;
  const match = url.match(/\/file\/d\/([^/]+)/);
  if (match?.[1]) {
    return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w200`;
  }
  return null;
}

export function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
