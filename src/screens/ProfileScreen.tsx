import { useEffect, useState } from "react";
import Feather from "@expo/vector-icons/Feather";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePreventRemove } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as ImagePicker from "expo-image-picker";
import {
  Avatar,
  Body,
  Button,
  Field,
  Logo,
  Notice,
  ui,
} from "../components/ui";
import { ConfirmDialog, type Confirmation } from "../components/ConfirmDialog";
import { useProfile } from "../context/ProfileContext";
import { isProfileValid, profileErrors } from "../utils/validation";
import type { Notifications, RootStackParamList } from "../types";
import { theme as t } from "../theme";
const preferences: { key: keyof Notifications; label: string; hint: string }[] =
  [
    {
      key: "orderStatuses",
      label: "Order statuses",
      hint: "Updates about your orders",
    },
    {
      key: "passwordChanges",
      label: "Password changes",
      hint: "Account security updates",
    },
    {
      key: "specialOffers",
      label: "Special offers",
      hint: "A little something on the house",
    },
    {
      key: "newsletters",
      label: "Newsletters",
      hint: "Fresh stories from our kitchen",
    },
  ];
export function ProfileScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, "Profile">) {
  const { profile, save, logout } = useProfile();
  const [draft, setDraft] = useState(profile!);
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(profile);
  const errors = profileErrors(draft);
  useEffect(() => {
    if (profile) setDraft(profile);
  }, [profile]);
  usePreventRemove(dirty && !busy, ({ data }) => {
    setConfirmation({
      title: "Discard your changes?",
      message: "Your unsaved edits will be lost.",
      confirmLabel: "Discard and leave",
      onConfirm: () => navigation.dispatch(data.action),
    });
  });
  const change = (
    key: "firstName" | "lastName" | "email" | "phone",
    value: string,
  ) => {
    setDraft((p) => ({ ...p, [key]: value }));
    setFeedback("");
    setError("");
  };
  async function saveChanges() {
    if (!isProfileValid(draft) || busy) return;
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      await save(draft);
      setFeedback("Changes saved. You’re all set.");
    } catch {
      setError(
        "Your changes could not be saved. Your edits are still here. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  function discard() {
    if (profile) setDraft(profile);
    setTouched({});
    setError("");
    setFeedback("Unsaved changes discarded.");
  }
  async function pickPhoto() {
    if (busy || picking) return;
    setPicking(true);
    setError("");
    setFeedback("");
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.35,
        base64: true,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (!asset?.base64)
        throw new Error("This photo could not be read. Try a different image.");
      if (asset.base64.length > 2_700_000)
        throw new Error("Choose a smaller photo (up to 2 MB).");
      const mime =
        Platform.OS === "web" ? asset.mimeType || "image/jpeg" : "image/jpeg";
      if (!["image/jpeg", "image/png", "image/webp"].includes(mime))
        throw new Error("Choose a JPEG, PNG or WebP image.");
      setDraft((p) => ({
        ...p,
        avatar: `data:${mime};base64,${asset.base64}`,
      }));
      setFeedback("Photo updated. Save changes to keep it.");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not open your photo library. Check photo permissions in device settings and try again.",
      );
    } finally {
      setPicking(false);
    }
  }
  async function logOut() {
    setBusy(true);
    setError("");
    try {
      await logout();
    } catch {
      setError(
        "We could not clear your profile. You are still logged in. Please try again.",
      );
      setBusy(false);
    }
  }
  return (
    <SafeAreaView style={ui.screen}>
      <KeyboardAvoidingView
        style={ui.shell}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.content}
        >
          <View style={s.header}>
            <Pressable
              disabled={busy || picking}
              accessibilityRole="button"
              accessibilityLabel="Back to menu"
              onPress={() => navigation.goBack()}
              style={({ pressed }) => [s.back, pressed && { opacity: 0.65 }]}
            >
              <Feather
                name="chevron-left"
                size={26}
                color={t.colors.green}
                accessible={false}
              />
            </Pressable>
            <Logo />
            <View style={{ width: 48 }} />
          </View>
          <View style={s.form}>
            <Text style={ui.eyebrow}>MAKE YOURSELF AT HOME</Text>
            <Text accessibilityRole="header" style={ui.heading}>
              Personal information
            </Text>
            <Body style={s.subtitle}>
              Your place at the Little Lemon table.
            </Body>
            <Text style={s.label}>Profile picture</Text>
            <View style={s.photoRow}>
              <Avatar
                key={draft.avatar?.slice(-24) || "initials"}
                profile={draft}
                size={80}
              />
              <View style={{ flex: 1, gap: 8 }}>
                <Button
                  title={draft.avatar ? "Change photo" : "Choose photo"}
                  variant="green"
                  onPress={() => void pickPhoto()}
                  busy={picking}
                  disabled={busy}
                />
                <Button
                  title="Remove photo"
                  variant="outline"
                  disabled={!draft.avatar || busy || picking}
                  onPress={() => {
                    setDraft((p) => ({ ...p, avatar: null }));
                    setFeedback("Photo removed. Save changes to keep it.");
                  }}
                />
              </View>
            </View>
            <Field
              label="First name *"
              value={draft.firstName}
              onChangeText={(v) => change("firstName", v)}
              onBlur={() => setTouched((p) => ({ ...p, firstName: true }))}
              error={touched.firstName ? errors.firstName : ""}
              autoCapitalize="words"
              autoComplete="given-name"
              maxLength={50}
              editable={!busy}
            />
            <Field
              label="Last name"
              value={draft.lastName}
              onChangeText={(v) => change("lastName", v)}
              onBlur={() => setTouched((p) => ({ ...p, lastName: true }))}
              error={touched.lastName ? errors.lastName : ""}
              autoCapitalize="words"
              autoComplete="family-name"
              maxLength={50}
              editable={!busy}
            />
            <Field
              label="Email *"
              value={draft.email}
              onChangeText={(v) => change("email", v)}
              onBlur={() => setTouched((p) => ({ ...p, email: true }))}
              error={touched.email ? errors.email : ""}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              maxLength={254}
              editable={!busy}
            />
            <Field
              label="Phone number"
              value={draft.phone}
              onChangeText={(v) => change("phone", v)}
              onBlur={() => setTouched((p) => ({ ...p, phone: true }))}
              error={touched.phone ? errors.phone : ""}
              keyboardType="phone-pad"
              autoComplete="tel"
              maxLength={30}
              editable={!busy}
            />
            <View style={s.preferences}>
              <Text accessibilityRole="header" style={ui.title}>
                Email notifications
              </Text>
              <Body style={s.preferenceNote}>
                Choose what you’d like to hear about. These preferences are
                saved on this device.
              </Body>
              {preferences.map(({ key, label, hint }) => (
                <View key={key} style={s.preference}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.preferenceLabel}>{label}</Text>
                    <Body style={s.preferenceHint}>{hint}</Body>
                  </View>
                  <View style={s.switchTarget}>
                    <Switch
                      accessibilityLabel={label}
                      value={draft.notifications[key]}
                      disabled={busy}
                      onValueChange={(value) => {
                        setDraft((p) => ({
                          ...p,
                          notifications: { ...p.notifications, [key]: value },
                        }));
                        setFeedback("");
                      }}
                      trackColor={{
                        false: t.colors.muted,
                        true: t.colors.green,
                      }}
                      thumbColor={t.colors.white}
                      {...(Platform.OS === "web"
                        ? { activeThumbColor: t.colors.white }
                        : {})}
                      hitSlop={{ top: 12, bottom: 12, left: 6, right: 6 }}
                    />
                  </View>
                </View>
              ))}
            </View>
            {error ? <Notice error>{error}</Notice> : null}
            {feedback ? <Notice>{feedback}</Notice> : null}
            <View style={s.actions}>
              <Button
                title="Save Changes"
                onPress={() => void saveChanges()}
                busy={busy}
                disabled={!dirty || !isProfileValid(draft) || picking}
              />
              <Button
                title="Discard Changes"
                variant="outline"
                onPress={discard}
                disabled={!dirty || busy || picking}
              />
              <Button
                title="Log Out"
                variant="primary"
                disabled={busy || picking}
                onPress={() =>
                  setConfirmation({
                    title: "Leave the table?",
                    message:
                      "This will remove your profile, photo and preferences from this device.",
                    confirmLabel: "Log out and clear profile",
                    onConfirm: () => void logOut(),
                  })
                }
              />
              <Body style={s.privacy}>
                Your information stays on this device.
              </Body>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <ConfirmDialog
        confirmation={confirmation}
        onCancel={() => setConfirmation(null)}
      />
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  content: { paddingBottom: 24 },
  header: {
    minHeight: 88,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  back: {
    minWidth: 48,
    minHeight: 48,
    borderRadius: 24,
    backgroundColor: t.colors.mist,
    alignItems: "center",
    justifyContent: "center",
  },
  backText: { fontSize: 36, color: t.colors.green, lineHeight: 42 },
  form: { padding: 24, paddingTop: 12 },
  subtitle: { color: t.colors.muted, marginBottom: 24 },
  label: {
    fontFamily: t.fonts.bold,
    fontSize: 14,
    color: t.colors.green,
    marginBottom: 12,
  },
  photoRow: {
    flexDirection: "row",
    gap: 24,
    alignItems: "center",
    marginBottom: 28,
  },
  preferences: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: t.colors.line,
    paddingTop: 24,
  },
  preferenceNote: { fontSize: 14, color: t.colors.muted, marginVertical: 12 },
  preference: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  preferenceLabel: {
    fontFamily: t.fonts.bold,
    fontSize: 16,
    color: t.colors.ink,
  },
  preferenceHint: { color: t.colors.muted, fontSize: 13, lineHeight: 20 },
  switchTarget: {
    minHeight: 48,
    minWidth: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  actions: { marginTop: 24, gap: 12 },
  privacy: {
    fontSize: 13,
    color: t.colors.muted,
    textAlign: "center",
    marginTop: 8,
  },
});
