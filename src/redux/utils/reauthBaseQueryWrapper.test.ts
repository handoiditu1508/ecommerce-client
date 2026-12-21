import apiUrl from "@/test/msw/apiUrl";
import { buildLoginResponse } from "@/test/msw/handlers/authHandlers";
import server from "@/test/msw/server";
import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";
import appApi from "../apis/appApi";
import { setupStore } from "../store";

const hour = 60 * 60 * 1000;

// A protected endpoint used only by these tests; it goes through the real
// reauthBaseQueryWrapper(axiosBaseQuery(...)) pipeline of appApi.
const protectedApi = appApi.injectEndpoints({
  endpoints: (builder) => ({
    getReauthTestResource: builder.query<{ ok: boolean; }, number>({
      query: (requestNumber) => `/reauth-test/resource?n=${requestNumber}`,
    }),
  }),
});

/**
 * A store for a signed-in user whose access token has expired but whose refresh token is still valid.
 */
const signedInStore = (refreshTokenExpiration = Date.now() + (24 * hour)) => setupStore({
  auth: {
    expiration: Date.now() - 1000,
    refreshTokenExpiration,
    user: null,
    loading: false,
  },
});

/**
 * Mocks the protected resource: 401 until the refresh endpoint succeeded, then 200.
 * Returns counters so tests can assert how many calls were made.
 */
const mockExpiredAccessToken = ({ refreshSucceeds = true } = {}) => {
  const calls = { resource: 0, refresh: 0 };
  let refreshed = false;

  server.use(
    http.get(apiUrl("/reauth-test/resource"), () => {
      calls.resource++;

      return refreshed
        ? HttpResponse.json({ ok: true })
        : HttpResponse.json({ message: "Unauthorized" }, { status: 401 });
    }),
    // Exact server route (POST /api/auth/RefreshToken), so a wrong URL fails the test as an unhandled request.
    http.post(apiUrl("/auth/refreshToken"), () => {
      calls.refresh++;
      if (!refreshSucceeds) {
        return HttpResponse.json({ message: "Unauthorized" }, { status: 401 });
      }
      refreshed = true;

      return HttpResponse.json(buildLoginResponse({ expiration: Date.now() + hour }));
    }),
  );

  return calls;
};

describe("reauthBaseQueryWrapper", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns data without refreshing when the request succeeds", async () => {
    const calls = { refresh: 0 };
    server.use(
      http.get(apiUrl("/reauth-test/resource"), () => HttpResponse.json({ ok: true })),
      http.post(apiUrl("/auth/refreshToken"), () => {
        calls.refresh++;

        return HttpResponse.json(buildLoginResponse());
      }),
    );
    const store = signedInStore();

    const result = await store.dispatch(protectedApi.endpoints.getReauthTestResource.initiate(1));

    expect(result.data).toEqual({ ok: true });
    expect(calls.refresh).toBe(0);
  });

  it("signs the user out without trying to refresh when the refresh token has expired", async () => {
    vi.spyOn(console, "error").mockImplementation(() => { });
    const calls = mockExpiredAccessToken();
    const store = signedInStore(Date.now() - 1000);

    const result = await store.dispatch(protectedApi.endpoints.getReauthTestResource.initiate(2));

    expect(result.error).toMatchObject({ status: 401 });
    expect(calls).toEqual({ resource: 1, refresh: 0 });
    expect(store.getState().auth.expiration).toBeNull();
    expect(store.getState().auth.refreshTokenExpiration).toBeNull();
  });

  it("signs the user out without trying to refresh when there is no refresh token", async () => {
    vi.spyOn(console, "error").mockImplementation(() => { });
    const calls = mockExpiredAccessToken();
    const store = setupStore({
      auth: { expiration: Date.now() - 1000, refreshTokenExpiration: null, user: null, loading: false },
    });

    const result = await store.dispatch(protectedApi.endpoints.getReauthTestResource.initiate(7));

    expect(result.error).toMatchObject({ status: 401 });
    expect(calls.refresh).toBe(0);
    expect(store.getState().auth.expiration).toBeNull();
  });

  it("signs the user out when the server rejects the refresh token", async () => {
    vi.spyOn(console, "error").mockImplementation(() => { });
    const calls = mockExpiredAccessToken({ refreshSucceeds: false });
    const store = signedInStore();

    const result = await store.dispatch(protectedApi.endpoints.getReauthTestResource.initiate(8));

    expect(result.error).toMatchObject({ status: 401 });
    expect(calls).toEqual({ resource: 1, refresh: 1 });
    expect(store.getState().auth.expiration).toBeNull();
  });

  it("refreshes the token once and retries when the access token expired", async () => {
    vi.spyOn(console, "error").mockImplementation(() => { });
    const calls = mockExpiredAccessToken();
    const store = signedInStore();

    const result = await store.dispatch(protectedApi.endpoints.getReauthTestResource.initiate(3));

    expect(result.data).toEqual({ ok: true });
    expect(calls).toEqual({ resource: 2, refresh: 1 });
    expect(store.getState().auth.expiration).toBeGreaterThan(Date.now());
  });

  it("refreshes only once when several requests fail with 401 at the same time", async () => {
    vi.spyOn(console, "error").mockImplementation(() => { });
    const calls = mockExpiredAccessToken();
    const store = signedInStore();

    const results = await Promise.all([4, 5, 6].map((n) => (
      store.dispatch(protectedApi.endpoints.getReauthTestResource.initiate(n))
    )));

    expect(results.map((r) => r.data)).toEqual([{ ok: true }, { ok: true }, { ok: true }]);
    expect(calls.refresh).toBe(1);
  });
});
