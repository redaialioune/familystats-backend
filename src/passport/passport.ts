import { User } from "@/types";
import passport from "passport";

passport.serializeUser((user, done) => {
  return done(null, user);
});

passport.deserializeUser((user: User, done) => {
  return done(null, user);
});
