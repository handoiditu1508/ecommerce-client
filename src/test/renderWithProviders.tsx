import { AppStore, RootState, setupStore } from "@/redux/store";
import { render, RenderOptions } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ReactElement } from "react";
import { createMemoryRouter, Outlet, RouteObject, RouterProvider } from "react-router-dom";
import TestProviders from "./TestProviders";

type RenderWithProvidersOptions = Omit<RenderOptions, "wrapper"> & {
  /**
   * URL the router starts at, e.g. `/login?returnUrl=/cart`.
   */
  route?: string;
  /**
   * Route pattern the component is mounted on, e.g. `/products/:productId`.
   */
  path?: string;
  /**
   * Extra routes, e.g. a stub page to assert where a component navigates to.
   */
  routes?: RouteObject[];
  preloadedState?: Partial<RootState>;
  store?: AppStore;
};

/**
 * Renders `ui` the way the app does (fresh Redux store, router, MUI theme, date pickers),
 * and returns the store, the router and a `user-event` instance alongside the usual queries.
 */
export default function renderWithProviders(ui: ReactElement, {
  route = "/",
  path = "/*",
  routes = [],
  preloadedState,
  store = setupStore(preloadedState),
  ...renderOptions
}: RenderWithProvidersOptions = {}) {
  const router = createMemoryRouter([
    {
      element: (
        <TestProviders store={store}>
          <Outlet />
        </TestProviders>
      ),
      children: [
        ...routes,
        { path, element: ui },
      ],
    },
  ], { initialEntries: [route] });

  return {
    store,
    router,
    user: userEvent.setup(),
    ...render(<RouterProvider router={router} />, renderOptions),
  };
}
