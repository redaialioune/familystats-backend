import { validatePassword, validateUsername, validateEmail } from "@/utils/validator";
import { Router } from "express";
import { ResponseError, ResponseSuccess } from "@/resp";
import { db } from "@/db/sqlite";
import { users as usersTable } from "@/db/schema";
import { hash, compare } from "bcryptjs";
import { createJWTToken } from "@/utils/jwt";
import { getUser } from "@/utils/db";
import { createSession, createSessionCookie } from "@/session";

const router = Router();

function validateFields(password: string, username?: string, email?: string): string | null {
  if (username !== undefined) {
    const vusername = validateUsername(username);
    if (vusername !== null) return vusername;
  }

  if (email !== undefined) {
    const vemail = validateEmail(email);
    if (vemail !== null) return vemail;
  }

  const vpswd = validatePassword(password);
  if (vpswd !== null) return vpswd;
  return null;
}

router.post("/login", async (req, res) => {
  if (req.user !== undefined) {
    return ResponseError.no_access(res);
  }

  const {username, email, password} = req.body;
  if ((username === undefined && email === undefined) || password === undefined) {
    return ResponseError.bad_fields(res);
  }

  const validFields = validateFields(password, username, email);
  if (validFields !== null) {
    return ResponseError.bad_fields(res, validFields);
  }

  const dbUser = await getUser(username ?? "", email ?? "");
  if (dbUser === undefined) {
    return ResponseError.unauthorized(res, "invalid credentials");
  }

  const {passwordHash, ...user} = dbUser;
  if (passwordHash === null) {
    return ResponseError.unauthorized(res, "invalid credentials");
  }
  
  const comparison = await compare(password, passwordHash);
  if (!comparison) {
    return ResponseError.unauthorized(res, "invalid credentials");
  }

  const token = await createSession(user.id);
  createSessionCookie(token, res);
  req.user = user;
  ResponseSuccess.object(res, 204);
});

router.post("/register", async (req, res) => {
  if (req.user !== undefined) {
    return ResponseError.no_access(res);
  }

  const {username, email, password} = req.body;
  if (username === undefined || email === undefined || password === undefined) {
    return ResponseError.bad_fields(res);
  }

  const validFields = validateFields(password, username, email);
  if (validFields !== null) {
    return ResponseError.bad_fields(res, validFields);
  }

  const dbUser = await getUser(username, email);
  if (dbUser !== undefined) {
    return ResponseError.conflict(res, "a user with the same username or email already exists.");
  }

  const pswdHash = await hash(password, 10);
  const dbUsers = await db.insert(usersTable).values({
    passwordHash: pswdHash,
    username: username,
    email: email,
    photo: null
  }).returning();

  const {passwordHash, ...user} = dbUsers[0];
  const token = await createSession(user.id);
  createSessionCookie(token, res);
  req.user = user;
  ResponseSuccess.object(res, 204);
});

export default router;