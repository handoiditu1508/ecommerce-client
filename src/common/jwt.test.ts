import { describe, expect, it } from "vitest";
import { decodeJwtPayload } from "./jwt";

const toBase64Url = (value: object) => {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");

  return btoa(binary).replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
};
const buildToken = (payload: object) => `${toBase64Url({ alg: "RS256", typ: "JWT" })}.${toBase64Url(payload)}.signature`;

describe("decodeJwtPayload", () => {
  it("decodes the payload, including non-ASCII characters", () => {
    const payload = { email: "le.van.an@example.com", name: "Lê Văn An" };

    expect(decodeJwtPayload<typeof payload>(buildToken(payload))).toEqual(payload);
  });

  it.each(["", "not-a-jwt", "header.%%%.signature"])("returns null for malformed token %o", (token) => {
    expect(decodeJwtPayload(token)).toBeNull();
  });
});
