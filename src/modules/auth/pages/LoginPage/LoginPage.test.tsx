import { LoginCommand } from "@/models/apis/auth/login";
import apiUrl from "@/test/msw/apiUrl";
import { buildLoginResponse } from "@/test/msw/handlers/authHandlers";
import server from "@/test/msw/server";
import renderWithProviders from "@/test/renderWithProviders";
import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";
import LoginPage from ".";

// The real buttons load Google/Facebook SDK scripts from the internet; replace them with plain buttons.
vi.mock("@/components/GoogleSignInButton", () => ({
  default: () => <button type="button">Google</button>,
}));
vi.mock("@/components/FacebookSignInButton", () => ({
  default: () => <button type="button">Facebook</button>,
}));

const renderLoginPage = (route = "/login") => renderWithProviders(<LoginPage />, {
  route,
  path: "/login",
  routes: [
    { path: "/", element: <h1>Home page</h1> },
    { path: "/cart", element: <h1>Cart page</h1> },
  ],
});

/**
 * Captures the body of every login request so tests can assert what was sent.
 */
const captureLoginRequests = (response = () => HttpResponse.json(buildLoginResponse())) => {
  const requests: LoginCommand[] = [];
  server.use(http.post(apiUrl("/auth/login"), async ({ request }) => {
    requests.push(await request.json() as LoginCommand);

    return response();
  }));

  return requests;
};

describe("LoginPage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows required-field errors and does not call the API when the form is empty", async () => {
    const requests = captureLoginRequests();
    const { user } = renderLoginPage();

    await user.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findAllByText("This field is required.")).toHaveLength(2);
    expect(requests).toEqual([]);
  });

  it("signs in, stores the session and goes to the home page", async () => {
    const requests = captureLoginRequests();
    const { user, store } = renderLoginPage();

    await user.type(screen.getByLabelText(/email or username/i), "jane.doe");
    await user.type(screen.getByLabelText(/^password/i), "Str0ng!pass");
    await user.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByRole("heading", { name: "Home page" })).toBeInTheDocument();
    expect(requests).toEqual([{ username: "jane.doe", password: "Str0ng!pass", isPersistent: false }]);
    expect(store.getState().auth.user?.username).toBe("jane.doe");
    expect(store.getState().auth.expiration).toBeGreaterThan(Date.now());
  });

  it("returns to the page in returnUrl after signing in", async () => {
    captureLoginRequests();
    const { user } = renderLoginPage("/login?returnUrl=/cart");

    await user.type(screen.getByLabelText(/email or username/i), "jane.doe");
    await user.type(screen.getByLabelText(/^password/i), "Str0ng!pass");
    await user.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByRole("heading", { name: "Cart page" })).toBeInTheDocument();
  });

  it("moves to the two-factor step when the account has 2FA enabled", async () => {
    captureLoginRequests(() => HttpResponse.json(buildLoginResponse({
      twoFactorAuthenticate: true,
      expiration: undefined,
      refreshTokenExpiration: undefined,
      user: undefined,
      cooldown: 60,
    })));
    const { user, store } = renderLoginPage();

    await user.type(screen.getByLabelText(/email or username/i), "jane.doe");
    await user.type(screen.getByLabelText(/^password/i), "Str0ng!pass");
    await user.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByRole("heading", { name: "Two-Factor Authentication" })).toBeInTheDocument();
    expect(store.getState().auth.expiration).toBeNull();
  });

  it("stays on the login page and shows the server's error when the credentials are wrong", async () => {
    vi.spyOn(console, "error").mockImplementation(() => { });
    captureLoginRequests(() => HttpResponse.json(
      { code: "Identity-001", message: "Invalid username or password." },
      { status: 400 },
    ));
    const { user, store } = renderLoginPage();

    await user.type(screen.getByLabelText(/email or username/i), "jane.doe");
    await user.type(screen.getByLabelText(/^password/i), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Sign In" }));

    // The error toast is rendered by the app layout; here we check the notification it would show.
    await vi.waitFor(() => {
      expect(store.getState().notification.notifications).toEqual([
        expect.objectContaining({ severity: "error", text: "Invalid username or password." }),
      ]);
    });
    expect(screen.getByRole("button", { name: "Sign In" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Home page" })).not.toBeInTheDocument();
    expect(store.getState().auth.expiration).toBeNull();
  });
});
