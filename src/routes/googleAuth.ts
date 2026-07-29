import { Router } from "express";
import { DASHBOARD_URL } from "../constants";
import passport from "passport";
import jwt from "jsonwebtoken";

const router = Router();

router.get("/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));
router.get("/auth/google/callback", passport.authenticate("google", { 
  failureRedirect: "/auth/google/failure",
  session: false
}), (req, res) => {
  if (req.user === undefined) {
    return res.status(401).json({ error: "unauthorized", message: "User is not logged in." });
  }

  // TODO: make this a short-lived token and use refresh tokens every time they expire
  const token = jwt.sign(req.user, process.env.JWT_SECRET!, { expiresIn: "7d" });
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV! == "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000  
  });

  res.redirect(DASHBOARD_URL);
});

router.get("/auth/google/failure", (req, res) => {
  res.send("Could not authenticate with google, please try again later.");
});

export default router;