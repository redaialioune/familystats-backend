import { Router } from "express";
import { MemberPostRequest } from "../types";
import { db } from "../db/sqlite";
import { members as membersTable } from "../db/schema";

const router = Router();

router.post("/", async (req, res) => {
  const { firstName, familyName, born } = req.body as MemberPostRequest;
  if (!firstName || !familyName || !born) {
    res.status(400).json({ status: "error", error: "missing_fields", message: "missing required fields." });
    return;
  }

  if (req.user === undefined) {
    return;
  }

  const members = await db.insert(membersTable).values({
    userId: req.user.id,
    firstName: firstName,
    familyName: familyName,
    born: new Date(born)
  }).returning({ id: membersTable.id });

  res.status(201).json({ status: "ok", id: members[0].id });
});

export default router;