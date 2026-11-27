import { Router } from "express";
import { ResponseError, ResponseSuccess } from "../resp";
import { db } from "../db/sqlite";
import { users as usersTable } from "../db/schema";
import { userExists } from "../utils";

const router = Router();

router.post("/register", async (req, res) => {
  const token = req.cookies?.token;
  if (token !== undefined) {
    return ResponseError.no_access(res);
  }

  const {username, email, password} = req.body;
  if (username === undefined || email === undefined || password === undefined) {
    return ResponseError.bad_fields(res);
  }

  const exists = await userExists(username, email);
  if (exists) {
    return ResponseError.conflict(res, "a user with the same username or email already exists.");
  }
  
 // ResponseSuccess.object(res, 204);
});

export default router;