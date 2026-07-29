import express from "express";
import passport from "passport"
import session from "express-session"
import "./db/sqlite";
import "./auth";

// ROUTES //
import googleAuth from "./routes/googleAuth";
//        //

const app = express();
app.use(session({
  secret: process.env.SESSION_SECRET!,
  resave: false,
  saveUninitialized: true
}));

app.use(passport.initialize());
app.use(passport.session());
app.use(googleAuth);

// OTHER //
app.listen(8080, () => {
  console.log("server running at http://localhost:8080");
});

app.use((req, res) => {
  res.status(404).send({
    error: "Not found",
    status: 404,
    message: `unknown url`
  });
})