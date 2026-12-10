import { NextFunction, Request, Response } from "express";
import { ResponseError } from "../resp";
import { db } from "@/db/sqlite";
import { createSession, createSessionCookie, revokeSession } from "@/session";

  // TODO: create a handful of utility functions in utils/db.ts
  // that handle the process of finding something in a table
async function middleware(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.token;
  if (token === undefined && req.url.startsWith("/auth")) {
    next();
    return;
  }

  if (token === undefined) {
    return ResponseError.unauthorized(res);
  }

  const session = await db.query.sessions.findFirst({
    where: (sessions, {eq}) => eq(sessions.token, token)
  });

  if (session === undefined) {
    res.clearCookie("token");
    return ResponseError.unauthorized(res);
  }

  if (session.expiresAt <= Date.now()) {
    res.clearCookie("token");
    return ResponseError.unauthorized(res, "access token has expired. it must be refreshed.");
  }

  if (session.revokesAt <= Date.now()) {
    res.clearCookie("token");
    const token = await createSession(session.userId);
    await revokeSession(session.id);
    createSessionCookie(token, res);
  }

  const dbUser = await db.query.users.findFirst({
    where: (users, {eq}) => eq(users.id, session.userId)
  });

  if (dbUser === undefined) {
    res.clearCookie("token");
    return ResponseError.unauthorized(res, "invalid or expired token.");
  }

  const { passwordHash, ...user } = dbUser;
  req.user = user;
  next();
}

export default middleware;