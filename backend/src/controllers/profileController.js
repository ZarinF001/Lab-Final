import User from "../models/User.js";
import { toPublicUser } from "../utils/publicUser.js";
import { assertProfileInput } from "../validators/userValidator.js";

export function getMyProfile(req, res) {
  return res.json({ user: toPublicUser(req.user) });
}

export async function updateMyProfile(req, res, next) {
  try {
    const input = assertProfileInput(req.body ?? {});
    const user = await User.findById(req.user._id).select("_id name email studentId phone role");
    if (!user) return res.status(401).json({ message: "Authentication required." });

    user.name = input.name;
    user.phone = input.phone;
    await user.save();
    return res.json({ user: toPublicUser(user) });
  } catch (error) {
    return next(error);
  }
}
