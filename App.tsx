import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useFonts } from "expo-font";
import Feather from "@expo/vector-icons/Feather";
import { StatusBar } from "expo-status-bar";
import { ProfileProvider, useProfile } from "./src/context/ProfileContext";
import { OnboardingScreen } from "./src/screens/OnboardingScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { Body, Button, Logo, Notice } from "./src/components/ui";
import type { RootStackParamList } from "./src/types";
import { theme as t } from "./src/theme";
const Stack = createNativeStackNavigator<RootStackParamList>();
const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: t.colors.green,
    background: t.colors.white,
    text: t.colors.ink,
  },
};
function Navigation() {
  const { profile, loading, error, retry, logout } = useProfile();
  const [resetError, setResetError] = useState("");
  const [resetting, setResetting] = useState(false);
  async function reset() {
    setResetting(true);
    setResetError("");
    try {
      await logout();
    } catch {
      setResetError("Reset failed. Please try again.");
    } finally {
      setResetting(false);
    }
  }
  if (loading)
    return (
      <View style={s.center}>
        <Logo />
        <ActivityIndicator
          accessibilityLabel="Restoring profile"
          color={t.colors.green}
        />
        <Body>Setting your table…</Body>
      </View>
    );
  if (error)
    return (
      <View style={s.center}>
        <Logo />
        <Notice error>{error}</Notice>
        <Button title="Retry loading profile" onPress={() => void retry()} />
        <Button
          title="Reset local profile"
          variant="outline"
          busy={resetting}
          onPress={() => void reset()}
        />
        {resetError ? <Notice error>{resetError}</Notice> : null}
      </View>
    );
  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: "none",
          contentStyle: { backgroundColor: t.colors.white },
        }}
      >
        {profile ? (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
          </>
        ) : (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
export default function App() {
  const [loaded, error] = useFonts({
    ...Feather.font,
    Markazi: require("@expo-google-fonts/markazi-text/400Regular/MarkaziText_400Regular.ttf"),
    Karla: require("@expo-google-fonts/karla/400Regular/Karla_400Regular.ttf"),
    KarlaBold: require("@expo-google-fonts/karla/700Bold/Karla_700Bold.ttf"),
  });
  if (error)
    return (
      <View style={s.center}>
        <Text>
          Little Lemon could not load its fonts. Please restart the application.
        </Text>
      </View>
    );
  if (!loaded)
    return (
      <View style={s.center}>
        <ActivityIndicator
          accessibilityLabel="Loading fonts"
          color={t.colors.green}
        />
      </View>
    );
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <ProfileProvider>
        <Navigation />
      </ProfileProvider>
    </SafeAreaProvider>
  );
}
const s = StyleSheet.create({
  center: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
    backgroundColor: t.colors.white,
  },
});
