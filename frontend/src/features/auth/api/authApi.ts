import { api } from "@/shared/api/client";
import type { PublicUser } from "@/shared/types/user";
import type { AuthResponse, LoginInput, SignupInput } from "@/features/auth/types";

export function loginRequest(input: LoginInput) {
  return api<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export function registerRequest(input: SignupInput) {
  return api<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export async function meRequest(token: string) {
  const result = await api<{ user: PublicUser }>("/api/auth/me", {}, token);
  return result.user;
}
