// Must stay first. The redux modules import each other in a cycle
// (appApi -> reauthBaseQueryWrapper -> authSlice -> authApi -> appApi). Entering the cycle at authSlice
// initialises everything in a safe order;
import "@/redux/slices/authSlice";
import "@testing-library/jest-dom/vitest";
import "./i18n";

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
