import { fireEvent, render, waitFor } from "@testing-library/react-native";
import * as ImagePicker from "expo-image-picker";
import { OnboardingScreen } from "../src/screens/OnboardingScreen";
import { ProfileScreen } from "../src/screens/ProfileScreen";
import { HomeScreen } from "../src/screens/HomeScreen";
import { useProfile } from "../src/context/ProfileContext";
import { loadMenu } from "../src/services/menuStorage";
import { menu } from "../src/data/menu";
import { newProfile } from "../src/utils/validation";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../src/types";
jest.mock("../src/context/ProfileContext", () => ({ useProfile: jest.fn() }));
jest.mock("../src/services/menuStorage", () => ({ loadMenu: jest.fn() }));
jest.mock("@react-navigation/native", () => ({ usePreventRemove: jest.fn() }));
jest.mock("expo-image-picker", () => ({ launchImageLibraryAsync: jest.fn() }));
const save = jest.fn();
const logout = jest.fn();
const profile = newProfile("Ada", "ada@example.com");
const navigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  dispatch: jest.fn(),
};
const profileProps = {
  navigation,
  route: { key: "Profile", name: "Profile" },
} as unknown as NativeStackScreenProps<RootStackParamList, "Profile">;
const homeProps = {
  navigation,
  route: { key: "Home", name: "Home" },
} as unknown as NativeStackScreenProps<RootStackParamList, "Home">;
test("home exposes a loading state while the menu store is pending", () => {
  jest
    .mocked(useProfile)
    .mockReturnValue({
      profile,
      save,
      logout,
      loading: false,
      error: null,
      retry: jest.fn(),
    });
  jest.mocked(loadMenu).mockImplementationOnce(() => new Promise(() => {}));
  const screen = render(<HomeScreen {...homeProps} />);
  expect(screen.getByLabelText("Loading menu")).toBeTruthy();
  expect(screen.getByText("Preparing something delicious…")).toBeTruthy();
});
beforeEach(() => {
  jest.clearAllMocks();
  save.mockResolvedValue(undefined);
  logout.mockResolvedValue(undefined);
  jest.mocked(useProfile).mockReturnValue({
    profile,
    save,
    logout,
    loading: false,
    error: null,
    retry: jest.fn(),
  });
  jest.mocked(loadMenu).mockResolvedValue({ items: menu, warning: null });
});
test("onboarding disables Next until both inputs are valid and persists details", async () => {
  const screen = render(<OnboardingScreen />);
  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  fireEvent.changeText(screen.getByLabelText("First name *"), "Ada");
  fireEvent.changeText(screen.getByLabelText("Email *"), "invalid");
  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  fireEvent.changeText(screen.getByLabelText("Email *"), "ada@example.com");
  fireEvent.press(screen.getByRole("button", { name: "Next" }));
  await waitFor(() => expect(save).toHaveBeenCalledWith(profile));
});
test("onboarding shows a save failure and keeps inputs", async () => {
  save.mockRejectedValueOnce(new Error("Disk full"));
  const screen = render(<OnboardingScreen />);
  fireEvent.changeText(screen.getByLabelText("First name *"), "Ada");
  fireEvent.changeText(screen.getByLabelText("Email *"), "ada@example.com");
  fireEvent.press(screen.getByRole("button", { name: "Next" }));
  await waitFor(() =>
    expect(screen.getByText(/could not be saved/)).toBeTruthy(),
  );
  expect(screen.getByLabelText("First name *").props.value).toBe("Ada");
});
test("profile discards all unsaved edits and validates phone", () => {
  const screen = render(<ProfileScreen {...profileProps} />);
  fireEvent.changeText(screen.getByLabelText("First name *"), "Grace");
  fireEvent.changeText(screen.getByLabelText("Phone number"), "12");
  expect(screen.getByRole("button", { name: "Save Changes" })).toBeDisabled();
  fireEvent.press(screen.getByRole("button", { name: "Discard Changes" }));
  expect(screen.getByLabelText("First name *").props.value).toBe("Ada");
  expect(screen.getByLabelText("Phone number").props.value).toBe("");
  expect(save).not.toHaveBeenCalled();
});
test("profile saves edited fields and notification preferences", async () => {
  const screen = render(<ProfileScreen {...profileProps} />);
  fireEvent.changeText(screen.getByLabelText("Last name"), "Lovelace");
  fireEvent(screen.getByLabelText("Newsletters"), "valueChange", true);
  fireEvent.press(screen.getByRole("button", { name: "Save Changes" }));
  await waitFor(() =>
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({
        lastName: "Lovelace",
        notifications: { ...profile.notifications, newsletters: true },
      }),
    ),
  );
});
test("photo selection, persistence on save, and removal", async () => {
  jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValueOnce({
    canceled: false,
    assets: [
      {
        uri: "file://photo.jpg",
        width: 100,
        height: 100,
        base64: "dGVzdA==",
      },
    ],
  });
  const screen = render(<ProfileScreen {...profileProps} />);
  fireEvent.press(screen.getByRole("button", { name: "Choose photo" }));
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Change photo" })).toBeTruthy(),
  );
  fireEvent.press(screen.getByRole("button", { name: "Save Changes" }));
  await waitFor(() =>
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ avatar: "data:image/jpeg;base64,dGVzdA==" }),
    ),
  );
  await waitFor(() =>
    expect(
      screen.getByRole("button", { name: "Remove photo" }),
    ).not.toBeDisabled(),
  );
  fireEvent.press(screen.getByRole("button", { name: "Remove photo" }));
  expect(screen.getByRole("button", { name: "Choose photo" })).toBeTruthy();
});
test("cancelled photo picker and failure keep current profile", async () => {
  jest
    .mocked(ImagePicker.launchImageLibraryAsync)
    .mockResolvedValueOnce({ canceled: true, assets: null });
  const screen = render(<ProfileScreen {...profileProps} />);
  fireEvent.press(screen.getByRole("button", { name: "Choose photo" }));
  await waitFor(() =>
    expect(
      screen.getByRole("button", { name: "Choose photo" }),
    ).not.toBeDisabled(),
  );
  jest
    .mocked(ImagePicker.launchImageLibraryAsync)
    .mockRejectedValueOnce(new Error("Photo access denied"));
  fireEvent.press(screen.getByRole("button", { name: "Choose photo" }));
  await waitFor(() =>
    expect(screen.getByText("Photo access denied")).toBeTruthy(),
  );
  expect(save).not.toHaveBeenCalled();
});
test("logout requires confirmation and invokes storage clearing", async () => {
  const screen = render(<ProfileScreen {...profileProps} />);
  fireEvent.press(screen.getByRole("button", { name: "Log Out" }));
  expect(logout).not.toHaveBeenCalled();
  fireEvent.press(
    screen.getByRole("button", { name: "Log out and clear profile" }),
  );
  await waitFor(() => expect(logout).toHaveBeenCalledTimes(1));
});
test("home combines filters, clears empty state and opens profile", async () => {
  const screen = render(<HomeScreen {...homeProps} />);
  await waitFor(() => expect(screen.getByText("Greek Salad")).toBeTruthy());
  fireEvent.press(screen.getByRole("button", { name: "Desserts" }));
  expect(screen.queryByText("Greek Salad")).toBeNull();
  fireEvent.changeText(screen.getByLabelText("Search menu"), "fish");
  expect(screen.getByText("No dishes found.")).toBeTruthy();
  fireEvent.press(screen.getByRole("button", { name: "Clear filters" }));
  expect(screen.getByText("Greek Salad")).toBeTruthy();
  fireEvent.press(screen.getByRole("button", { name: "Open profile" }));
  expect(navigation.navigate).toHaveBeenCalledWith("Profile");
});
test("menu cache failure renders bundled fallback and retry recovers", async () => {
  jest.mocked(loadMenu).mockRejectedValueOnce(new Error("SQLite unavailable"));
  const screen = render(<HomeScreen {...homeProps} />);
  await waitFor(() =>
    expect(screen.getByText(/menu cache is unavailable/)).toBeTruthy(),
  );
  expect(screen.getByText("Greek Salad")).toBeTruthy();
  fireEvent.press(screen.getByRole("button", { name: "Retry menu cache" }));
  await waitFor(() =>
    expect(screen.queryByText(/menu cache is unavailable/)).toBeNull(),
  );
});
