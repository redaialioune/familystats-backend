import { Router } from "express";
import { DASHBOARD_URL } from "@/constants";
import { ResponseError } from "@/resp";
import passport from "passport";
import { createSession, createSessionCookie } from "@/session";

export const router = Router();

router.get("/", passport.authenticate("google", { scope: ["profile", "email"] }));
router.get("/callback", passport.authenticate("google", { 
  failureRedirect: "/google/failure",
  session: false
}), async (req, res) => {
  if (req.user === undefined) {
    return ResponseError.unauthorized(res);
  }

  const token = await createSession(req.user.id);
  createSessionCookie(token, res);
  // TODO: shouldn't the frontend redirect instead?
  res.redirect(DASHBOARD_URL);
});

router.get("/failure", (req, res) => {
  res.send("Could not authenticate with google, please try again later.");
});

export default router;