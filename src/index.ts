import { FRONTEND_URL } from "./constants";
import { ResponseError } from "./resp";
import { Routes } from "./routes/routes";
import { Middlewares } from "./middleware/middlewares";
import express from "express";
import cookieParser from "cookie-parser"
import passport from "passport"
import cors from "cors"
import "./db/sqlite";

// PASSORT //
import "./passport/passport";
import "./passport/googleStrategy";

const app = express();
app.use(cors({
  origin: FRONTEND_URL,
  credentials: true
}));
app.use(cookieParser());
app.use(passport.initialize());
app.use(express.json());

// MIDDLEWARES //
app.use(Middlewares.ratelimit);
app.use(Middlewares.auth);

// ROUTES //
app.use("/account", Routes.account);
app.use("/member", Routes.member);
app.use("/mischief", Routes.mischief);

// AUTH ROUTES //
app.use("/auth/google", Routes.googleAuth);
app.use("/auth", Routes.localAuth);
app.post("/auth/refresh", Routes.refresh);

// OTHER //
app.listen(8080, () => {
  console.log(`server running on http://localhost:8080`);
});

app.use((_, res) => {
  ResponseError.not_found(res);
})