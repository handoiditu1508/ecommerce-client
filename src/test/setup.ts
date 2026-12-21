// Must stay first. The redux modules import each other in a cycle
// (appApi -> reauthBaseQueryWrapper -> authSlice -> authApi -> appApi). Entering the cycle at authSlice
// initialises everything in a safe order; entering at appApi/productApi (e.g. a test importing cartSlice)
// would read `appApi` before it exists.
import "@/redux/slices/authSlice";
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import axios from "axios";
import { afterAll, afterEach, beforeAll } from "vitest";
import "./i18n";
import server from "./msw/server";

// jsdom 29 sends XMLHttpRequest through undici, which MSW 3 cannot intercept (it hooks Node's http/https).
// Send axios requests with fetch in tests so they reach the MSW handlers instead of the network.
axios.defaults.adapter = "fetch";

// jsdom does not implement these browser APIs; MUI (useMediaQuery, DataGrid) needs them.
if (!window.matchMedia) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string): MediaQueryList => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => { },
      removeListener: () => { },
      addEventListener: () => { },
      removeEventListener: () => { },
      dispatchEvent: () => false,
    }),
  });
}

if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class ResizeObserverStub implements ResizeObserver {
    observe() { }

    unobserve() { }

    disconnect() { }
  };
}

// Fail the test when a component calls an API that the test did not mock.
beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  localStorage.clear();
});

afterAll(() => {
  server.close();
});
