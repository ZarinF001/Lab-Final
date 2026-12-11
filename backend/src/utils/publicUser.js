export function toPublicUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    studentId: user.studentId,
    phone: user.phone ?? "",
    role: user.role
  };
}
