import { validatePassword, validateUsername, validateEmail } from "../utils/validator";
import { Router } from "express";
import { ResponseError, ResponseSuccess } from "../resp";
import { db } from "../db/sqlite";
import { users as usersTable } from "../db/schema";
import { hash } from "bcryptjs";
import { createJWTToken } from "../utils/jwt";
import { userExists } from "../utils/db";

const router = Router();

function validateFields(username: string, password: string, email: string): string | null {
  const vusername = validateUsername(username);
  const vpswd = validatePassword(password);
  const vemail = validateEmail(email);

  if (vusername !== null) return vusername;
  if (vpswd !== null) return vpswd;
  if (vemail !== null) return vemail;

  return null;
}

router.post("/register", async (req, res) => {
  if (req.user !== undefined) {
    return ResponseError.no_access(res);
  }

  const {username, email, password} = req.body;
  if (username === undefined || email === undefined || password === undefined) {
    return ResponseError.bad_fields(res);
  }

  const validFields = validateFields(username, password, email);
  if (validFields !== null) {
    return ResponseError.bad_fields(res, validFields);
  }

  const exists = await userExists(username, email);
  if (exists) {
    return ResponseError.conflict(res, "a user with the same username or email already exists.");
  }

  const pswdHash = await hash(password, 10);
  const user = {
    username: username,
    email: email,
    photo: null
  };

  const dbUsers = await db.insert(usersTable).values({
    passwordHash: pswdHash,
    ...user
  }).returning();

  req.user = {
    id: dbUsers[0].id,
    createdAt: dbUsers[0].createdAt,
    ...user
  }

  createJWTToken(res, req);
  ResponseSuccess.object(res, 204);
});

export default router;