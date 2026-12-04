import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Body, Button, Field, Logo, Notice, ui } from "../components/ui";
import { Hero } from "../components/Hero";
import { useProfile } from "../context/ProfileContext";
import { newProfile, validEmail, validName } from "../utils/validation";
import { theme as t } from "../theme";
export function OnboardingScreen() {
  const { save } = useProfile();
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState({ firstName: false, email: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function next() {
    if (!validName(firstName) || !validEmail(email) || busy) return;
    setBusy(true);
    setError("");
    try {
      await save(newProfile(firstName, email));
    } catch {
      setError("Your details could not be saved. Please try again.");
    } finally {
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
            <Logo />
          </View>
          <Hero welcome />
          <View style={s.form}>
            <Text style={ui.eyebrow}>WELCOME TO THE TABLE</Text>
            <Text accessibilityRole="header" style={ui.heading}>
              Let’s get to know you.
            </Text>
            <Body style={s.subtitle}>
              A few details, and you’re ready to explore the menu.
            </Body>
            <Field
              label="First name *"
              value={firstName}
              onChangeText={setFirstName}
              onBlur={() => setTouched((p) => ({ ...p, firstName: true }))}
              editable={!busy}
              autoComplete="given-name"
              textContentType="givenName"
              autoCapitalize="words"
              maxLength={50}
              returnKeyType="next"
              error={
                touched.firstName && !validName(firstName)
                  ? "Enter your first name (no numbers)."
                  : ""
              }
            />
            <Field
              label="Email *"
              value={email}
              onChangeText={setEmail}
              onBlur={() => setTouched((p) => ({ ...p, email: true }))}
              editable={!busy}
              autoComplete="email"
              textContentType="emailAddress"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={254}
              returnKeyType="done"
              onSubmitEditing={() => void next()}
              error={
                touched.email && !validEmail(email)
                  ? "Enter a valid email address."
                  : ""
              }
            />
            {error ? <Notice error>{error}</Notice> : null}
            <Button
              title="Next"
              onPress={() => void next()}
              disabled={!validName(firstName) || !validEmail(email)}
              busy={busy}
            />
            <Body style={s.privacy}>
              Your profile stays on this device. No password needed.
            </Body>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  content: { flexGrow: 1 },
  header: { minHeight: 88, alignItems: "center", justifyContent: "center" },
  form: { padding: 24, paddingTop: 28 },
  subtitle: { color: t.colors.muted, marginTop: 4, marginBottom: 24 },
  privacy: {
    fontSize: 13,
    textAlign: "center",
    color: t.colors.muted,
    marginTop: 16,
  },
});
