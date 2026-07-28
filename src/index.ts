import { DASHBOARD_URL } from "../constants";
import express from "express";
import passport from "passport"
import session from "express-session"
import "./db/sqlite";
import "./auth";

const app = express();
app.use(session({
  secret: process.env.SESSION_SECRET!,
  resave: false,
  saveUninitialized: true
}));
app.use(passport.initialize());
app.use(passport.session());

// GOOGLE AUTH //
app.get("/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));
app.get("/auth/google/callback", passport.authenticate("google", { 
  failureRedirect: "/auth/google/failure"
}), (req, res) => {
  res.redirect(DASHBOARD_URL);
});

app.get("/auth/google/failure", (req, res) => {
  res.send("Could not authenticate with google, please try again later.");
});
//             //

app.use((req, res) => {
  res.status(404).send({
    error: "Not found",
    status: 404,
    message: `unknown url`
  });
})

app.listen(8080, () => {
  console.log("server running at http://localhost:8080");
});