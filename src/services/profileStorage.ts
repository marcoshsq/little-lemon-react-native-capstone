import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Profile } from "../types";
import { isProfileValid, normalizeProfile } from "../utils/validation";
export const PROFILE_KEY = "@little-lemon/profile:v1";
export function decodeProfile(raw: string): Profile {
  const record: unknown = JSON.parse(raw);
  if (
    !record ||
    typeof record !== "object" ||
    !("version" in record) ||
    record.version !== 1 ||
    !("profile" in record)
  )
    throw new Error("The saved profile could not be read.");
  const p = record.profile as Partial<Profile> | null;
  if (
    !p ||
    !["firstName", "lastName", "email", "phone"].every(
      (key) => typeof p[key as keyof Profile] === "string",
    ) ||
    !(
      p.avatar === null ||
      (typeof p.avatar === "string" &&
        p.avatar.startsWith("data:image/") &&
        p.avatar.length <= 2_800_000)
    ) ||
    !p.notifications ||
    !["orderStatuses", "passwordChanges", "specialOffers", "newsletters"].every(
      (key) =>
        typeof p.notifications?.[key as keyof Profile["notifications"]] ===
        "boolean",
    ) ||
    !isProfileValid(p as Profile)
  )
    throw new Error("The saved profile could not be read.");
  return normalizeProfile(p as Profile);
}
export async function loadProfile(): Promise<Profile | null> {
  const raw = await AsyncStorage.getItem(PROFILE_KEY);
  return raw === null ? null : decodeProfile(raw);
}
export async function saveProfile(profile: Profile) {
  if (!isProfileValid(profile))
    throw new Error("Please check your profile information.");
  const normalized = normalizeProfile(profile);
  const raw = JSON.stringify({ version: 1, profile: normalized });
  decodeProfile(raw);
  await AsyncStorage.setItem(PROFILE_KEY, raw);
  return normalized;
}
export async function clearProfile() {
  await AsyncStorage.removeItem(PROFILE_KEY);
}
