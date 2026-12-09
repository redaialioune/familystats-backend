import { NextFunction, Request, Response } from "express";
import { ResponseError } from "../resp";
import { verifyJWT } from "../utils/jwt";

function middleware(req: Request, res: Response, next: NextFunction) {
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
}

export default middleware;