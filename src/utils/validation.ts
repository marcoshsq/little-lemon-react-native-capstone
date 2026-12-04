import type { Profile } from "../types";
export const validName = (value: string) =>
  value.trim().length > 0 &&
  value.trim().length <= 50 &&
  /\p{L}/u.test(value) &&
  !/[\p{Cc}\p{N}<>]/u.test(value);
export const validEmail = (value: string) =>
  value.trim().length <= 254 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
export const validPhone = (value: string) =>
  !value.trim() ||
  (/^\+?[\d\s().-]+$/.test(value.trim()) &&
    value.replace(/\D/g, "").length >= 7 &&
    value.replace(/\D/g, "").length <= 15);
export function profileErrors(profile: Profile) {
  return {
    firstName: validName(profile.firstName)
      ? ""
      : "Enter a first name (1–50 characters, no numbers).",
    lastName:
      !profile.lastName.trim() || validName(profile.lastName)
        ? ""
        : "Enter a last name (up to 50 characters, no numbers).",
    email: validEmail(profile.email) ? "" : "Enter a valid email address.",
    phone: validPhone(profile.phone)
      ? ""
      : "Use a phone number with 7–15 digits.",
  };
}
export const isProfileValid = (profile: Profile) =>
  Object.values(profileErrors(profile)).every((error) => !error);
export const normalizeProfile = (p: Profile): Profile => ({
  ...p,
  firstName: p.firstName.trim(),
  lastName: p.lastName.trim(),
  email: p.email.trim().toLowerCase(),
  phone: p.phone.trim(),
  notifications: { ...p.notifications },
});
export const newProfile = (firstName: string, email: string): Profile =>
  normalizeProfile({
    firstName,
    email,
    lastName: "",
    phone: "",
    avatar: null,
    notifications: {
      orderStatuses: true,
      passwordChanges: true,
      specialOffers: false,
      newsletters: false,
    },
  });
