export type LoginInput = {
  email: string;
  password: string;
};

export type SignupInput = {
  name: string;
  email: string;
  studentId: string;
  password: string;
};

export type AuthResponse = {
  token: string;
  expiresIn: string;
  user: import("@/shared/types/user").PublicUser;
};
