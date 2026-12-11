import { api } from "@/shared/api/client";
import type { PublicUser } from "@/shared/types/user";

export type ProfileUpdate = {
  name: string;
  phone: string;
};

export async function getProfile(token: string) {
  const result = await api<{ user: PublicUser }>("/api/profile", {}, token);
  return result.user;
}

export async function updateProfile(token: string, input: ProfileUpdate) {
  const result = await api<{ user: PublicUser }>("/api/profile", {
    method: "PATCH",
    body: JSON.stringify(input)
  }, token);
  return result.user;
}
