import { eq } from "drizzle-orm";
import { Router } from "express";
import { users as usersTable } from "../db/schema";
import { db } from "../db/sqlite";
import { ResponseError, ResponseSuccess } from "../resp";
import { findSession, revokeSession } from "@/session";

const router = Router();

router.get("/me", async (req, res) => {
  const user = await db.query.users.findFirst({ 
    where: (users, {eq}) => eq(users.id, req.user?.id ?? -1) 
  });
  
  if (user == undefined) {
    res.clearCookie("token");
    ResponseError.custom(res, 401, "no_user", "please re-login");
    return;
  }

  if (req.user === undefined) {
    return;
  }

  ResponseSuccess.object(res, 200, req.user);
});

router.post("/logout", async (req, res) => {
  if (req.user === undefined) {
    return ResponseError.unauthorized(res);
  }

  const session = await findSession("token", req.cookies.token);
  if (session === undefined) {
    return ResponseError.unauthorized(res);
  }

  await revokeSession(session.id);
  res.clearCookie("token");
  ResponseSuccess.object(res, 200);
})

// TODO: add confirmation in the frontend
router.delete("/", async (req, res) => {
  if (req.user === undefined) {
    return ResponseError.unauthorized(res);
  }

  await db.delete(usersTable).where(eq(usersTable.id, req.user.id));
  res.clearCookie("token");
  ResponseSuccess.object(res, 200);
});

export default router;