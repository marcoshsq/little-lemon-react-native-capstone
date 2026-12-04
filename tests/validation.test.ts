import {
  validName,
  validEmail,
  validPhone,
  newProfile,
  isProfileValid,
  normalizeProfile,
} from "../src/utils/validation";
describe("profile validation", () => {
  test.each(["Ada", "Ana María", "O’Neil", "李", "João"])(
    "accepts international name %s",
    (name) => expect(validName(name)).toBe(true),
  );
  test.each(["", "   ", "123", "Ada2", "<script>", "a".repeat(51)])(
    "rejects invalid name %s",
    (name) => expect(validName(name)).toBe(false),
  );
  test.each(["ada@example.com", "name+lemon@example.co.uk"])(
    "accepts email %s",
    (email) => expect(validEmail(email)).toBe(true),
  );
  test.each(["x", "a@b", "@mail.com", "a b@example.com", "a@@mail.com"])(
    "rejects email %s",
    (email) => expect(validEmail(email)).toBe(false),
  );
  test.each(["", "+1 (312) 555-0100", "1234567"])(
    "accepts optional phone %s",
    (phone) => expect(validPhone(phone)).toBe(true),
  );
  test.each(["123", "555-abc-1234", "+".repeat(8), "1".repeat(16)])(
    "rejects phone %s",
    (phone) => expect(validPhone(phone)).toBe(false),
  );
  test("normalizes without mutating the draft", () => {
    const p = newProfile(" Ada ", "ADA@EXAMPLE.COM ");
    expect(p.firstName).toBe("Ada");
    expect(p.email).toBe("ada@example.com");
    const normalized = normalizeProfile(p);
    normalized.notifications.newsletters = true;
    expect(p.notifications.newsletters).toBe(false);
    expect(isProfileValid(p)).toBe(true);
  });
});
