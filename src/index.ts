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
  if (!token) {
    return res.status(401).json({ 
      status: "error",
      error: "unauthorized",
      message: "User is not logged in."
    });
  }
  
  const user = verifyJWT(token);
  if (!user) {
    res.status(403).json({
      status: "error",
      error: "unauthorized",
      message: "Invalid or expired token." 
    });
    res.clearCookie("token");
    return;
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
  res.status(404).send({
    status: "error",
    error: "not_found",
    message: `unknown url`
  });
})