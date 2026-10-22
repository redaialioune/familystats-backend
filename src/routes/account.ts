import { eq } from "drizzle-orm";
import { Router } from "express";
import { users as usersTable } from "../db/schema";
import { db } from "../db/sqlite";
import { ResponseError, ResponseSuccess } from "../resp";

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

// TODO: re-implement these after short-lived tokens have been implemented.
/*
router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.status(200).json({ ok: true });
})

router.post("/delete", async (req, res) => {
  if (req.user === undefined) {
    return res.status(400);
  }

  await db.delete(usersTable).where(eq(usersTable.id, req.user.id));
  res.clearCookie("token");
  res.status(200).json({ ok: true });
});
*/

export default router;