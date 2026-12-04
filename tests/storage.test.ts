import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  clearProfile,
  decodeProfile,
  loadProfile,
  PROFILE_KEY,
  saveProfile,
} from "../src/services/profileStorage";
import { newProfile } from "../src/utils/validation";
beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
});
test("fresh install has no completed onboarding", async () =>
  expect(await loadProfile()).toBeNull());
test("round-trips a complete versioned profile, avatar and preferences", async () => {
  const p = newProfile("Ada", "ADA@example.com");
  p.avatar = "data:image/png;base64,dGVzdA==";
  p.notifications.newsletters = true;
  await saveProfile(p);
  expect(await loadProfile()).toEqual(p);
});
test.each([
  "not json",
  "{}",
  '{"version":2,"profile":{}}',
  '{"version":1,"profile":null}',
])("rejects corrupt state %s", (raw) =>
  expect(() => decodeProfile(raw)).toThrow(),
);
test("rejects invalid field and preference types", () => {
  const p = newProfile("Ada", "a@example.com");
  expect(() =>
    decodeProfile(
      JSON.stringify({
        version: 1,
        profile: {
          ...p,
          notifications: { ...p.notifications, newsletters: "yes" },
        },
      }),
    ),
  ).toThrow();
});
test("failed write does not replace the saved record", async () => {
  const p = newProfile("Ada", "a@example.com");
  await saveProfile(p);
  jest
    .mocked(AsyncStorage.setItem)
    .mockRejectedValueOnce(new Error("Disk full"));
  await expect(saveProfile({ ...p, firstName: "Grace" })).rejects.toThrow(
    "Disk full",
  );
  expect(await loadProfile()).toEqual(p);
});
test("logout removes every profile field and preserves unrelated storage", async () => {
  await saveProfile(newProfile("Ada", "a@example.com"));
  await AsyncStorage.setItem("unrelated", "keep");
  await clearProfile();
  expect(await AsyncStorage.getItem(PROFILE_KEY)).toBeNull();
  expect(await loadProfile()).toBeNull();
  expect(await AsyncStorage.getItem("unrelated")).toBe("keep");
});
test("failed logout reports error and retains saved profile", async () => {
  await saveProfile(newProfile("Ada", "a@example.com"));
  jest
    .mocked(AsyncStorage.removeItem)
    .mockRejectedValueOnce(new Error("Unavailable"));
  await expect(clearProfile()).rejects.toThrow("Unavailable");
  expect(await loadProfile()).not.toBeNull();
});
