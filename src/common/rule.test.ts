import CONFIG from "@/configs";
import { describe, expect, it } from "vitest";
import { validatePassword } from "./rule";

describe("validatePassword", () => {
  it.each([undefined, null, ""])("fails every rule for %o", (password) => {
    expect(validatePassword(password)).toEqual({
      minLength: false,
      special: false,
      lower: false,
      upper: false,
      number: false,
    });
  });

  it("passes every rule for a strong password", () => {
    expect(validatePassword("Str0ng!pass")).toEqual({
      minLength: true,
      special: true,
      lower: true,
      upper: true,
      number: true,
    });
  });

  it("requires exactly the configured minimum length", () => {
    const min = CONFIG.PASSWORD_MIN_LENGTH;

    expect(validatePassword("a".repeat(min - 1)).minLength).toBe(false);
    expect(validatePassword("a".repeat(min)).minLength).toBe(true);
  });

  it("reports each missing character class separately", () => {
    expect(validatePassword("lowercase1!")).toMatchObject({ upper: false, lower: true, number: true, special: true });
    expect(validatePassword("NoDigits!")).toMatchObject({ number: false });
    expect(validatePassword("NoSpecial1")).toMatchObject({ special: false });
  });
});
