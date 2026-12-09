import { Router } from "express";
import { DASHBOARD_URL } from "../constants";
import { ResponseError } from "../resp";
import { createJWTToken } from "../utils/jwt";
import passport from "passport";

export const router = Router();

router.get("/", passport.authenticate("google", { scope: ["profile", "email"] }));
router.get("/callback", passport.authenticate("google", { 
  failureRedirect: "/google/failure",
  session: false
}), (req, res) => {
  if (req.user === undefined) {
    return ResponseError.unauthorized(res);
  }

  createJWTToken(res, req);
  res.redirect(DASHBOARD_URL);
});

router.get("/failure", (req, res) => {
  res.send("Could not authenticate with google, please try again later.");
});

export default router;