import { useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { theme as t } from "../theme";
import type { Profile } from "../types";
export function Body({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<import("react-native").TextStyle>;
}) {
  return <Text style={[s.body, style]}>{children}</Text>;
}
export function Button({
  title,
  onPress,
  disabled = false,
  busy = false,
  variant = "primary",
  style,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  busy?: boolean;
  variant?: "primary" | "outline" | "green";
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        variant === "outline"
          ? s.outline
          : variant === "green"
            ? s.green
            : s.primary,
        (disabled || busy) && s.disabled,
        pressed && s.pressed,
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator
          color={variant === "green" ? t.colors.white : t.colors.ink}
        />
      ) : (
        <Text style={[s.buttonText, variant === "green" && s.white]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}
export function Field({
  label,
  error,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        {...props}
        accessibilityLabel={label}
        accessibilityHint={error || undefined}
        placeholderTextColor={t.colors.muted}
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          setFocused(false);
          props.onBlur?.(event);
        }}
        style={[s.input, focused && s.focused, !!error && s.invalid]}
      />
      {error ? (
        <Text accessibilityRole="alert" style={s.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
export function Logo() {
  return (
    <Image
      source={require("../../assets/logo.png")}
      style={s.logo}
      resizeMode="contain"
      accessibilityLabel="Little Lemon"
    />
  );
}
export function Avatar({
  profile,
  size = 48,
}: {
  profile: Pick<Profile, "firstName" | "lastName" | "avatar">;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  const initials =
    `${profile.firstName.trim().charAt(0)}${profile.lastName.trim().charAt(0)}`.toUpperCase();
  return (
    <View
      style={[s.avatar, { width: size, height: size, borderRadius: size / 2 }]}
    >
      {profile.avatar && !failed ? (
        <Image
          key={profile.avatar.slice(-20)}
          source={{ uri: profile.avatar }}
          onError={() => setFailed(true)}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          accessibilityLabel="Profile photo"
        />
      ) : (
        <Text style={[s.initials, { fontSize: size / 3 }]}>
          {initials || "LL"}
        </Text>
      )}
    </View>
  );
}
export function Notice({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  return (
    <View style={[s.notice, error && s.errorNotice]}>
      <Text
        accessibilityRole={error ? "alert" : undefined}
        accessibilityLiveRegion="polite"
        style={[s.body, error && { color: t.colors.error }]}
      >
        {children}
      </Text>
    </View>
  );
}
export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: t.colors.white },
  shell: { flex: 1, width: "100%", maxWidth: 640, alignSelf: "center" },
  padded: { padding: t.space.lg },
  heading: {
    fontFamily: t.fonts.heading,
    fontSize: 40,
    lineHeight: 44,
    color: t.colors.ink,
  },
  title: { fontFamily: t.fonts.bold, fontSize: 22, color: t.colors.ink },
  eyebrow: {
    fontFamily: t.fonts.bold,
    fontSize: 12,
    letterSpacing: 1.8,
    color: t.colors.green,
  },
  row: { flexDirection: "row", alignItems: "center", gap: t.space.md },
});
const s = StyleSheet.create({
  body: {
    fontFamily: t.fonts.body,
    fontSize: 16,
    lineHeight: 24,
    color: t.colors.ink,
  },
  button: {
    minHeight: 48,
    borderRadius: t.radius.sm,
    paddingHorizontal: 20,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  primary: { backgroundColor: t.colors.yellow, borderColor: t.colors.yellow },
  outline: { backgroundColor: t.colors.white, borderColor: t.colors.green },
  green: { backgroundColor: t.colors.green, borderColor: t.colors.green },
  buttonText: {
    fontFamily: t.fonts.bold,
    fontSize: 16,
    color: t.colors.ink,
    textAlign: "center",
  },
  white: { color: t.colors.white },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.7 },
  field: { gap: 6, marginBottom: t.space.md },
  label: { fontFamily: t.fonts.bold, fontSize: 14, color: t.colors.green },
  input: {
    minHeight: 52,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: t.colors.muted,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: t.fonts.body,
    fontSize: 16,
    color: t.colors.ink,
    backgroundColor: t.colors.white,
  },
  focused: {
    borderColor: t.colors.green,
    borderWidth: 2,
    paddingHorizontal: 13,
  },
  invalid: { borderColor: t.colors.error },
  error: { fontFamily: t.fonts.body, color: t.colors.error, fontSize: 14 },
  logo: { width: 176, height: 48 },
  avatar: {
    backgroundColor: t.colors.cream,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  initials: { fontFamily: t.fonts.bold, color: t.colors.green },
  notice: {
    borderRadius: 8,
    padding: 12,
    backgroundColor: t.colors.mist,
    marginVertical: 8,
  },
  errorNotice: { backgroundColor: "#FFF1EF" },
});
