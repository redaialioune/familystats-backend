import { FRONTEND_URL } from "./constants";
import { ResponseError } from "./resp";
import { verifyJWT } from "./utils/jwt";
import { Routes } from "./routes/Routes";
import express from "express";
import cookieParser from "cookie-parser"
import passport from "passport"
import cors from "cors"
import "./db/sqlite";
import "./auth";

// MIDDLEWARES //
import authMiddleware from "./middleware/auth"
//             //

const app = express();
app.use(cors({
  origin: FRONTEND_URL,
  credentials: true
}));
app.use(cookieParser());
app.use(passport.initialize());
app.use(express.json());
app.use(Routes.googleAuth);

// MIDDLEWARES //
app.use(authMiddleware);

// ROUTES //
app.use("/account", Routes.account);
app.use("/member", Routes.member);
app.use("/mischief", Routes.mischief);
app.use("/", Routes.main);

// OTHER //
app.listen(8080, () => {
  console.log(`server running on http://localhost:8080`);
});

app.use((_, res) => {
  ResponseError.not_found(res);
})