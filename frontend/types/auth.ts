import type { User } from "./user";

export type Role = "CANDIDATE" | "RECRUITER" | "ADMIN";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: "RECRUITER";
  /** Recruiter only */
  companyName?: string;
}

/** Result of login / register. The session itself lives in an httpOnly cookie; `accessToken` is only used in bearer mode. */
export interface AuthResponse {
  user: User;
  accessToken?: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
}
