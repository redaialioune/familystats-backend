import { User } from "./types";
import { FRONTEND_URL } from "./constants";
import express from "express";
import cookieParser from "cookie-parser"
import passport from "passport"
import jwt from "jsonwebtoken"
import cors from "cors"
import "./db/sqlite";
import "./auth";

// ROUTES //
import googleAuth from "./routes/googleAuth";
import accountRoute from "./routes/account";
import memberRoute from "./routes/member";
import mischiefRoute from "./routes/mischief"
import { ResponseError } from "./resp";
//        //

const app = express();
app.use(cors({
  origin: FRONTEND_URL,
  credentials: true
}));
app.use(cookieParser());
app.use(passport.initialize());
app.use(express.json());
app.use(googleAuth);

function verifyJWT(token: string): User | undefined {
  try {
    return jwt.verify(token, process.env.JWT_SECRET!) as User;
  } catch {
    return undefined;
  }
}

app.use((req, res, next) => {
  const token = req.cookies?.token;
  if (token === undefined) {
    return ResponseError.unauthorized(res);
  }
  
  const user = verifyJWT(token);
  if (user === undefined) {
    res.clearCookie("token");
    return ResponseError.unauthorized(res, "invalid or expired token.");
  }
  
  req.user = user;
  next();
});

// EVERYTHING ELSE GOES HERE
app.use("/account", accountRoute);
app.use("/member", memberRoute);
app.use("/mischief", mischiefRoute);

// OTHER //
app.listen(8080, () => {
  console.log(`server running on http://localhost:8080`);
});

app.use((req, res) => {
  ResponseError.not_found(res);
})