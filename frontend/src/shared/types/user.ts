export type Role = "student" | "warden";

export type PublicUser = {
  id: string;
  name: string;
  email: string;
  studentId: string;
  phone: string;
  role: Role;
};

export function homePath(role: Role) {
  return role === "warden" ? "/warden" : "/student";
}
