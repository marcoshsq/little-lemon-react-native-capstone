import { act, renderHook, waitFor } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ProfileProvider, useProfile } from "../src/context/ProfileContext";
import { newProfile } from "../src/utils/validation";
import { PROFILE_KEY } from "../src/services/profileStorage";
beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
});
test("hydrates onboarding, saves, and restores a saved profile in a new provider", async () => {
  const first = renderHook(useProfile, { wrapper: ProfileProvider });
  await waitFor(() => expect(first.result.current.loading).toBe(false));
  expect(first.result.current.profile).toBeNull();
  await act(async () => {
    await first.result.current.save(newProfile("Ada", "ada@example.com"));
  });
  first.unmount();
  const restored = renderHook(useProfile, { wrapper: ProfileProvider });
  await waitFor(() =>
    expect(restored.result.current.profile?.firstName).toBe("Ada"),
  );
});
test("failed save and logout retain the active profile", async () => {
  const { result } = renderHook(useProfile, { wrapper: ProfileProvider });
  await waitFor(() => expect(result.current.loading).toBe(false));
  await act(async () => {
    await result.current.save(newProfile("Ada", "ada@example.com"));
  });
  jest
    .mocked(AsyncStorage.setItem)
    .mockRejectedValueOnce(new Error("Disk full"));
  await act(async () => {
    await expect(
      result.current.save(newProfile("Grace", "grace@example.com")),
    ).rejects.toThrow();
  });
  expect(result.current.profile?.firstName).toBe("Ada");
  jest
    .mocked(AsyncStorage.removeItem)
    .mockRejectedValueOnce(new Error("Unavailable"));
  await act(async () => {
    await expect(result.current.logout()).rejects.toThrow();
  });
  expect(result.current.profile?.firstName).toBe("Ada");
  await act(async () => {
    await result.current.logout();
  });
  expect(result.current.profile).toBeNull();
});
test("corrupt data is preserved for retry until the user explicitly resets", async () => {
  await AsyncStorage.setItem(PROFILE_KEY, "corrupt");
  const { result } = renderHook(useProfile, { wrapper: ProfileProvider });
  await waitFor(() => expect(result.current.error).not.toBeNull());
  expect(await AsyncStorage.getItem(PROFILE_KEY)).toBe("corrupt");
  await act(async () => {
    await result.current.logout();
  });
  expect(result.current.error).toBeNull();
  expect(await AsyncStorage.getItem(PROFILE_KEY)).toBeNull();
});
