import { FRONTEND_URL } from "./constants";
import { ResponseError } from "./resp";
import express from "express";
import cookieParser from "cookie-parser"
import passport from "passport"
import cors from "cors"
import "./db/sqlite";
import "./auth";

// ROUTES //
import googleAuth from "./routes/googleAuth";
import accountRoute from "./routes/account";
import memberRoute from "./routes/member";
import mischiefRoute from "./routes/mischief"
import mainRoute from "./routes/main"
import { verifyJWT } from "./utils/jwt";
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

app.use((req, res, next) => {
  const token = req.cookies?.token;
  if (token === undefined && (req.url == "/register" || req.url == "/login")) {
    next();
    return;
  }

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
app.use("/", mainRoute);

// OTHER //
app.listen(8080, () => {
  console.log(`server running on http://localhost:8080`);
});

app.use((req, res) => {
  ResponseError.not_found(res);
})