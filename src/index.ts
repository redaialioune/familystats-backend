import { User } from "./types";
import { FRONTEND_URL } from "./constants";
import express from "express";
import cookieParser from "cookie-parser"
import passport from "passport"
import jwt from "jsonwebtoken"
import cors from "cors"
import "./db/sqlite";
import "./auth";

import { db } from "./db/sqlite";
import { users as usersTable, identities as identitiesTable } from "./db/schema";
import { eq } from "drizzle-orm";

// ROUTES //
import googleAuth from "./routes/googleAuth";
//        //

const app = express();
app.use(cors({
  origin: FRONTEND_URL,
  credentials: true
}));
app.use(cookieParser());
app.use(passport.initialize());
app.use(googleAuth);

function verifyJWT(token: string): User | undefined {
  try {
    return jwt.verify(token, process.env.JWT_SECRET!) as User;
  } catch {
    return undefined;
  }
}

app.use((req, res, next) => {
  const token = req.headers.authorization;
  if (!token) {
    return res.status(401).json({ error: "unauthorized", message: "User is not logged in." });
  }

  const cookie = req.cookies?.token;
  if (!cookie || cookie != token) {
    return res.status(418).json({ error: "stop_trying", message: "bro doesn't know what hes doing lol" });
  }
  
  const user = verifyJWT(token);
  if (!user) {
    res.status(403).json({ error: "unauthorized", message: "Invalid or expired token." });
    res.clearCookie("token");
    return;
  }
  
  req.user = user;
  next();
});

// EVERYTHING ELSE GOES HERE
app.get("/me", (req, res) => {
  res.status(200).send(req.user);
});

app.post("/account/verify", (req, res) => {
  const user = db.query.users.findFirst({ where: (users, {eq}) => eq(users.id, req.user?.id ?? -1) });
  if (user == undefined) {
    res.clearCookie("token");
    res.status(401).json({ error: "no_user", message: "User does not exist. Please re-login." });
  }

  res.status(200).json({ ok: true });
});

app.post("/account/logout", (req, res) => {
  res.clearCookie("token");
  res.status(200).json({ ok: true });
})

app.post("/account/delete", async (req, res) => {
  if (req.user === undefined) {
    return res.status(400);
  }

  await db.delete(usersTable).where(eq(usersTable.id, req.user.id));
  res.clearCookie("token");
  res.status(200).json({ ok: true });
});

// OTHER //
app.listen(8080, () => {
  console.log("server running at http://localhost:8080");
});

app.use((req, res) => {
  res.status(404).send({
    error: "not_found",
    status: 404,
    message: `unknown url`
  });
})