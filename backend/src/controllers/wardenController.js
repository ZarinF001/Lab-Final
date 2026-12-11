import { toPublicUser } from "../utils/publicUser.js";

export function wardenOverview(req, res) {
  return res.json({
    title: "Warden desk",
    message: "Only a warden account can open this page.",
    warden: toPublicUser(req.user)
  });
}
