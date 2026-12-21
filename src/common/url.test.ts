import CONFIG from "@/configs";
import { describe, expect, it } from "vitest";
import { currentUrlWithPage, resolveFileUrl } from "./url";

describe("resolveFileUrl", () => {
  it.each([undefined, null, ""])("returns undefined for %o", (path) => {
    expect(resolveFileUrl(path)).toBeUndefined();
  });

  it("prefixes server-relative paths with the file server URL", () => {
    expect(resolveFileUrl("/files/a.png")).toBe(`${CONFIG.FILE_URL}/files/a.png`);
  });

  it.each(["https://cdn.example.com/a.png", "HTTP://example.com/a.png"])("keeps absolute URL %s unchanged", (url) => {
    expect(resolveFileUrl(url)).toBe(url);
  });
});

describe("currentUrlWithPage", () => {
  it("sets the page parameter on the current URL", () => {
    window.history.replaceState({}, "", "/products?search=shoe");

    const url = currentUrlWithPage(3);

    expect(url.pathname).toBe("/products");
    expect(url.searchParams.get("search")).toBe("shoe");
    expect(url.searchParams.get("page")).toBe("3");
  });

  it("supports a custom parameter name and leaves the URL alone without a page", () => {
    window.history.replaceState({}, "", "/products?p=2");

    expect(currentUrlWithPage(5, "p").searchParams.get("p")).toBe("5");
    expect(currentUrlWithPage(null, "p").searchParams.get("p")).toBe("2");
  });
});
