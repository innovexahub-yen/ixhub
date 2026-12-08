import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Image,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import Svg, { Path } from "react-native-svg";
import { captureRef } from "react-native-view-shot";
import { colors, radius } from "../theme/tokens";

export function NativeSignaturePad({
  label,
  required,
  value,
  onChange,
  onDrawingStateChange,
  error,
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (dataUrl: string) => void;
  onDrawingStateChange?: (drawing: boolean) => void;
  error?: string;
}) {
  const captureContainerRef = useRef<React.ComponentRef<typeof View> | null>(
    null
  );
  const [paths, setPaths] = useState<string[]>([]);
  const [currentPath, setCurrentPath] = useState("");
  const currentPathRef = useRef("");
  const onChangeRef = useRef(onChange);
  const onDrawingRef = useRef(onDrawingStateChange);

  useEffect(() => {
    onChangeRef.current = onChange;
    onDrawingRef.current = onDrawingStateChange;
  }, [onChange, onDrawingStateChange]);

  // Capture PNG only after React commits the updated <Path> list to the SVG view
  useEffect(() => {
    if (paths.length === 0) return;
    let cancelled = false;
    const handle = requestAnimationFrame(async () => {
      if (cancelled || !captureContainerRef.current) return;
      try {
        const base64 = await captureRef(
          captureContainerRef as unknown as Parameters<typeof captureRef>[0],
          {
            format: "png",
            quality: 0.9,
            result: "base64",
          }
        );
        if (!cancelled) {
          onChangeRef.current(`data:image/png;base64,${base64}`);
        }
      } catch {
        // ignore capture errors
      }
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(handle);
    };
  }, [paths]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          onDrawingRef.current?.(true);
          const { locationX, locationY } = evt.nativeEvent;
          const start = `M${locationX.toFixed(1)},${locationY.toFixed(1)}`;
          currentPathRef.current = start;
          setCurrentPath(start);
        },
        onPanResponderMove: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const next = `${currentPathRef.current} L${locationX.toFixed(1)},${locationY.toFixed(1)}`;
          currentPathRef.current = next;
          setCurrentPath(next);
        },
        onPanResponderRelease: () => {
          onDrawingRef.current?.(false);
          const finished = currentPathRef.current;
          currentPathRef.current = "";
          setCurrentPath("");
          if (!finished) return;
          setPaths((prev) => [...prev, finished]);
        },
        onPanResponderTerminate: () => {
          onDrawingRef.current?.(false);
        },
      }),
    []
  );

  function handleClear() {
    currentPathRef.current = "";
    setCurrentPath("");
    setPaths([]);
    onChange("");
  }

  const hasSignature = paths.length > 0 || Boolean(value);

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text style={styles.label}>
          {label}
          {required ? <Text style={{ color: colors.dangerText }}> *</Text> : null}
        </Text>
        <View style={styles.rightActions}>
          {hasSignature ? (
            <View style={styles.signedPill}>
              <Feather name="check" size={12} color={colors.successText} />
              <Text style={styles.signedText}>Signed</Text>
            </View>
          ) : null}
          <Pressable onPress={handleClear} style={styles.clearBtn}>
            <Feather name="rotate-ccw" size={12} color={colors.textSecondary} />
            <Text style={styles.clearText}>Clear</Text>
          </Pressable>
        </View>
      </View>

      <View
        style={[
          styles.padOuter,
          error ? { borderColor: "#DC2626" } : null,
        ]}
      >
        <View
          ref={captureContainerRef}
          collapsable={false}
          style={styles.canvasBg}
          {...panResponder.panHandlers}
        >
          {paths.length === 0 && value ? (
            <Image
              source={{ uri: value }}
              style={styles.savedPreview}
              resizeMode="contain"
            />
          ) : null}
          <Svg style={StyleSheet.absoluteFill}>
            {paths.map((d, idx) => (
              <Path
                key={`sig-${idx}`}
                d={d}
                stroke={colors.navy}
                strokeWidth={2.5}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            {currentPath ? (
              <Path
                d={currentPath}
                stroke={colors.navy}
                strokeWidth={2.5}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
          </Svg>
        </View>

        <View pointerEvents="none" style={styles.baseline} />
        {!hasSignature ? (
          <View pointerEvents="none" style={styles.placeholderOverlay}>
            <Text style={styles.placeholderText}>
              Sign directly with finger or stylus
            </Text>
          </View>
        ) : null}
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 16 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  label: {
    flex: 1,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: colors.textSecondary,
    paddingRight: 8,
  },
  rightActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  signedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.successBg,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  signedText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.successText,
  },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
    paddingHorizontal: 9,
    paddingVertical: 4,
    backgroundColor: colors.surface,
  },
  clearText: { fontSize: 11, fontWeight: "600", color: colors.textSecondary },
  padOuter: {
    height: 165,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.borderStrong,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    position: "relative",
  },
  canvasBg: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  savedPreview: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  baseline: {
    position: "absolute",
    left: 20,
    right: 20,
    bottom: 24,
    height: 1,
    backgroundColor: colors.divider,
  },
  placeholderOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    fontSize: 12.5,
    color: colors.textMuted,
    fontWeight: "500",
  },
  errorText: {
    marginTop: 4,
    fontSize: 12,
    color: colors.dangerText,
    fontWeight: "500",
  },
});
