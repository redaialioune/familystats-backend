import { db } from "../db/sqlite";
import { Router } from "express";
import { ResponseError, ResponseSuccess } from "../resp";
import { Mischief, MischiefPatchRequest, MischiefPostRequest } from "../types";
import { mischief as mischiefTable } from "../db/schema";
import { eq } from "drizzle-orm";
import { toNumber } from "../utils/general";
import { validateMember } from "@/utils/db";

const router = Router();

async function validateMischief(memberId: number, mischiefId: number): Promise<boolean> {
  const mischiefData = await db.query.mischief.findFirst({
    where: (mischiefs, { and, eq }) => and(
      eq(mischiefs.id, mischiefId),
      eq(mischiefs.memberId, memberId)
    )
  });

  return mischiefData !== undefined;
}

router.patch("/:memberId/:mischiefId", async (req, res) => {
  if (req.user == undefined) {
    return;
  }

  const { comment, deduction } = req.body as MischiefPatchRequest;
  if (comment === undefined || deduction === undefined) {
    ResponseError.bad_fields(res);
    return;
  }

  const memberId = toNumber(req.params.memberId);
  const mischiefId = toNumber(req.params.mischiefId);
	if (memberId === undefined || mischiefId === undefined) {
    ResponseError.invalid_url_params(res);
    return;
  }

	const accessible = await validateMember(req.user.id, memberId);
  if (!accessible) {
    ResponseError.no_access(res, "you cannot delete a mischief of a member that you do not have access to.");
    return;
  }

  const mischief = await validateMischief(memberId, mischiefId);
  if (!mischief) {
    ResponseError.no_access(res);
    return;
  }

  await db.update(mischiefTable).set({
    comment: comment,
    deduction: Math.max(0, deduction)
  }).where(eq(mischiefTable.id, mischiefId));
  ResponseSuccess.object(res, 200);
});

router.delete("/:memberId/:mischiefId", async (req, res) => {
  if (req.user == undefined) {
    return;
  }

  const memberId = toNumber(req.params.memberId);
  const mischiefId = toNumber(req.params.mischiefId);
	if (memberId === undefined || mischiefId === undefined) {
    ResponseError.invalid_url_params(res);
    return;
  }

	const accessible = await validateMember(req.user.id, memberId);
  if (!accessible) {
    ResponseError.no_access(res, "you cannot delete a mischief of a member that you do not have access to.");
    return;
  }

  const mischief = await validateMischief(memberId, mischiefId);
  if (!mischief) {
    ResponseError.no_access(res);
    return;
  }

  await db.delete(mischiefTable).where(eq(mischiefTable.id, mischiefId));
  ResponseSuccess.object(res, 204);
})

router.get("/:memberId", async (req, res) => {
  if (req.user == undefined) {
    return;
  }

  const memberId = toNumber(req.params.memberId);
	if (memberId === undefined) {
    ResponseError.invalid_url_params(res, "expected the member id to be an integer.");
    return;
  }

	const accessible = await validateMember(req.user.id, memberId);
  if (!accessible) {
    ResponseError.no_access(res, "you cannot get the mischiefs of a member that you do not have access to.");
    return;
  }

  const mischiefs: Mischief[] = await db.select()
    .from(mischiefTable)
    .where(eq(mischiefTable.memberId, memberId));

  ResponseSuccess.array(res, 200, mischiefs);
});

router.post("/:memberId", async (req, res) => {
  if (req.user === undefined) {
    return;
  }

	const memberId = toNumber(req.params.memberId);
	if (memberId === undefined) {
    ResponseError.invalid_url_params(res, "expected the member id to be an integer.");
    return;
  }

	const accessible = await validateMember(req.user.id, memberId);
  if (!accessible) {
    ResponseError.no_access(res, "you cannot add mischief to a member that you do not have access to.");
    return;
  }

  const { comment, deduction } = req.body as MischiefPostRequest;
  if (comment === undefined || deduction === undefined) {
    ResponseError.missing_fields(res, "missing required fields.");
    return;
  }

  if (typeof comment != "string" || typeof deduction != "number") {
    ResponseError.bad_fields(res, "bad fields.");
    return;
  }

	await db.insert(mischiefTable).values({
		memberId: memberId,
		deduction: Math.max(0, deduction),
		comment: comment
	});

	ResponseSuccess.object(res, 201);
});

export default router;