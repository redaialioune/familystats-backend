import { Router } from "express";
import { Member, MemberPatchRequest, MemberPostRequest } from "../types";
import { db } from "../db/sqlite";
import { members as membersTable } from "../db/schema";
import { eq } from "drizzle-orm";
import { ResponseError, ResponseSuccess } from "../resp";
import { toNumber, validateMember } from "../utils/general";
import { getMember } from "../utils/db";

const router = Router();

router.get("/all", async (req, res) => {
  if (req.user == undefined) {
    return;
  }

  const members: Member[] = await db.select()
    .from(membersTable)
    .where(eq(membersTable.userId, req.user.id));

  ResponseSuccess.array(res, 200, members);
});

router.get("/:id", async (req, res) => {
  if (req.user == undefined) {
    return;
  }

  const id = toNumber(req.params.id);
  if (id === undefined) {
    ResponseError.invalid_url_params(res, "expected the id to be an integer.");
    return;
  }

  const member = await getMember(req.user.id, id);
  if (member === undefined) {
    ResponseError.no_access(res, "you cannot get a member that you do not have access to.");
    return;
  }

  ResponseSuccess.object(res, 200, member);
});

router.delete("/:id", async (req, res) => {
  if (req.user == undefined) {
    return;
  }

  const id = toNumber(req.params.id);
  if (id === undefined) {
    ResponseError.invalid_url_params(res, "expected the id to be an integer.");
    return;
  }

  const accessible = await validateMember(req.user.id, id);
  if (!accessible) {
    ResponseError.no_access(res, "you cannot delete a member that you do not have access to.");
    return;
  }

  await db.delete(membersTable).where(eq(membersTable.id, id));
  ResponseSuccess.object(res, 204);
})

router.post("/", async (req, res) => {
  if (req.user === undefined) {
    return;
  }

  const { firstName, familyName, born } = req.body as MemberPostRequest;
  if (firstName === undefined || familyName === undefined || born == undefined) {
    ResponseError.missing_fields(res, "missing required fields.");
    return;
  }

  if (typeof firstName != "string" || typeof familyName != "string" || typeof born != "string") {
    ResponseError.bad_fields(res, "bad fields.");
    return;
  }

  const members = await db.insert(membersTable).values({
    userId: req.user.id,
    firstName: firstName,
    familyName: familyName,
    born: new Date(born)
  }).returning();

  ResponseSuccess.object(res, 201, members[0]);
});

router.patch("/:id", async (req, res) => {
  const patch = req.body as MemberPatchRequest;
  if (req.user === undefined) {
    return;
  }
  
  const id = toNumber(req.params.id);
  if (id === undefined) {
    ResponseError.invalid_url_params(res, "expected the id to be an integer.");
    return;
  }

  const member = await getMember(req.user.id, id);
  if (member === undefined) {
    ResponseError.no_access(res, "you cannot delete a member that you do not have access to.");
    return;
  }

  // PATCHES //
  if (patch.deduction !== undefined && typeof patch.deduction == "number") {
    const behaviour = member.behaviour - patch.deduction;
    await db.update(membersTable).set({behaviour}).where(eq(membersTable.id, id));
  }

  if (patch.born !== undefined && typeof patch.born == "string") {
    const born = new Date(patch.born); 
    await db.update(membersTable).set({born}).where(eq(membersTable.id, id));
  }

  if (patch.firstName !== undefined && typeof patch.firstName == "string") {
    await db.update(membersTable).set({ firstName: patch.firstName }).where(eq(membersTable.id, id));
  }

  if (patch.familyName !== undefined && typeof patch.familyName == "string") {
    await db.update(membersTable).set({ familyName: patch.familyName }).where(eq(membersTable.id, id));
  }
  //         //

  ResponseSuccess.object(res, 200);
});

export default router;