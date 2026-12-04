import { ENDPOINTS } from "@/constants/endpoints";
import type { AuthResponse, ForgotPasswordPayload, LoginPayload, RegisterPayload, ResetPasswordPayload } from "@/types/auth";
import type { User } from "@/types/user";
import { http, setAccessToken, toApiError } from "./api";

/** Stores a bearer token in memory only (and only if the backend returns one). */
function captureToken(res: AuthResponse) {
  if (res.accessToken) setAccessToken(res.accessToken);
  return res;
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    return captureToken(await http.post<AuthResponse>(ENDPOINTS.auth.login, payload));
  },
  async register(payload: RegisterPayload): Promise<AuthResponse> {
    return captureToken(await http.post<AuthResponse>(ENDPOINTS.auth.register, payload));
  },
  /** Returns the current user, or null when there is no valid session. */
  async me(): Promise<User | null> {
    try {
      const res = await http.get<User | { user: User }>(ENDPOINTS.auth.me);
      return "user" in res ? res.user : res;
    } catch (err) {
      if (toApiError(err).status === 401) return null;
      throw err;
    }
  },
  async logout(): Promise<void> {
    setAccessToken(null);
    try {
      await http.post(ENDPOINTS.auth.logout);
    } catch {
      /* the local session is cleared regardless */
    }
  },
  async forgotPassword(payload: ForgotPasswordPayload): Promise<void> {
    await http.post(ENDPOINTS.auth.forgotPassword, payload);
  },
  async resetPassword(payload: ResetPasswordPayload): Promise<void> {
    await http.post(ENDPOINTS.auth.resetPassword, payload);
  },
};
