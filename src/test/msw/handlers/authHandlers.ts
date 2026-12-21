import { LoginResponse } from "@/models/apis/auth/login";
import { http, HttpResponse } from "msw";
import buildUser from "../../factories/buildUser";
import apiUrl from "../apiUrl";

const hour = 60 * 60 * 1000;

/**
 * A successful login without two-factor authentication.
 */
export const buildLoginResponse = (overrides: Partial<LoginResponse> = {}): LoginResponse => ({
  expiration: Date.now() + hour,
  refreshTokenExpiration: Date.now() + (24 * hour),
  user: buildUser(),
  twoFactorAuthenticate: false,
  sentTime: new Date().toISOString(),
  cooldown: 0,
  ...overrides,
});

const authHandlers = [
  http.post(apiUrl("/auth/login"), () => HttpResponse.json(buildLoginResponse())),
  http.post(apiUrl("/auth/refreshToken"), () => HttpResponse.json(buildLoginResponse())),
];

export default authHandlers;
