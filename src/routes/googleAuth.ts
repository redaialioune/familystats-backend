import { Router } from "express";
import { DASHBOARD_URL } from "../constants";
import passport from "passport";

const router = Router();

router.get("/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));
router.get("/auth/google/callback", passport.authenticate("google", { 
  failureRedirect: "/auth/google/failure"
}), (req, res) => {
  res.redirect(DASHBOARD_URL);
});

router.get("/auth/google/failure", (req, res) => {
  res.send("Could not authenticate with google, please try again later.");
});

export default router;