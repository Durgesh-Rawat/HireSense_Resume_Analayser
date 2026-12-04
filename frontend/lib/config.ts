/** Frontend runtime configuration. Only non-secret values belong in NEXT_PUBLIC_* variables. */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

/**
 * AUTH CONTRACT — the backend uses an httpOnly session cookie ("cookie").
 *  - "cookie": httpOnly session cookie, requests sent with credentials.
 *  - "bearer": Authorization: Bearer <token>; token kept in memory only (never localStorage).
 */
export type AuthStrategy = "cookie" | "bearer";
export const AUTH_STRATEGY = (process.env.NEXT_PUBLIC_AUTH_STRATEGY ?? "cookie") as AuthStrategy;

/** JSON key casing used by the backend. FastAPI defaults to snake_case unless aliases are configured. */
export const API_CASE = (process.env.NEXT_PUBLIC_API_CASE ?? "camel") as "camel" | "snake";
