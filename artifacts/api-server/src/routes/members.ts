import { Router, type IRouter } from "express";
import { eq, desc, ilike, or, sql } from "drizzle-orm";
import { randomUUID } from "crypto";
import { db, membersTable, scanEventsTable } from "@workspace/db";
import {
  ListMembersQueryParams,
  CreateMemberBody,
  GetMemberParams,
  UpdateMemberParams,
  UpdateMemberBody,
  DeleteMemberParams,
  UpdateMemberStatusParams,
  UpdateMemberStatusBody,
  CheckMemberValidityParams,
  CheckMemberValidityQueryParams,
} from "@workspace/api-zod";
import { generateMemberHash, verifyMemberHash } from "../lib/hash";
import { generateQRDataUrl } from "../lib/qr";

const router: IRouter = Router();

function buildVerifyUrl(baseUrl: string, memberId: string, hash: string): string {
  return `${baseUrl}?id=${memberId}&hash=${hash}`;
}

function getBaseUrl(req: { protocol: string; get: (h: string) => string | undefined }): string {
  const host = req.get("host") || "localhost";
  const protocol = req.protocol || "https";
  return `${protocol}://${host}/`;
}

router.get("/members", async (req, res): Promise<void> => {
  const parsed = ListMembersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Bad request", message: parsed.error.message });
    return;
  }

  const { status, search } = parsed.data;

  let query = db.select().from(membersTable).$dynamic();

  if (status && status !== "all") {
    query = query.where(eq(membersTable.status, status));
  }

  if (search) {
    const searchPattern = `%${search}%`;
    if (status && status !== "all") {
      query = db
        .select()
        .from(membersTable)
        .where(
          sql`${membersTable.status} = ${status} AND (${ilike(membersTable.name, searchPattern)} OR ${ilike(membersTable.membershipNumber, searchPattern)} OR ${ilike(membersTable.mobile, searchPattern)})`
        )
        .$dynamic();
    } else {
      query = db
        .select()
        .from(membersTable)
        .where(
          or(
            ilike(membersTable.name, searchPattern),
            ilike(membersTable.membershipNumber, searchPattern),
            ilike(membersTable.mobile, searchPattern)
          )
        )
        .$dynamic();
    }
  }

  const members = await query.orderBy(desc(membersTable.createdAt));
  res.json(members);
});

router.post("/members", async (req, res): Promise<void> => {
  const parsed = CreateMemberBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Bad request", message: parsed.error.message });
    return;
  }

  const { name, address, mobile, membershipNumber, photoUrl } = parsed.data;

  const tempId = randomUUID();
  const hash = generateMemberHash(tempId, membershipNumber);
  const verifyUrl = buildVerifyUrl(getBaseUrl(req), tempId, hash);
  const qrData = await generateQRDataUrl(verifyUrl);

  let member: typeof membersTable.$inferSelect | undefined;
  try {
    [member] = await db
      .insert(membersTable)
      .values({
        id: tempId,
        name,
        address,
        mobile,
        membershipNumber,
        photoUrl: photoUrl || null,
        status: "active",
        hash,
        qrData,
      })
      .returning();
  } catch (err: unknown) {
    const fullMsg = JSON.stringify(err) + (err instanceof Error ? err.message + (err.cause instanceof Error ? err.cause.message : "") : String(err));
    if (fullMsg.includes("unique") || fullMsg.includes("duplicate")) {
      res.status(409).json({ error: "Conflict", message: "Membership number already exists" });
    } else {
      req.log.error({ err }, "Failed to create member");
      res.status(500).json({ error: "Internal error", message: "Failed to create member" });
    }
    return;
  }

  res.status(201).json(member);
});

router.get("/members/verify/:id", async (req, res): Promise<void> => {
  const params = CheckMemberValidityParams.safeParse(req.params);
  const query = CheckMemberValidityQueryParams.safeParse(req.query);

  if (!params.success || !query.success) {
    res.status(400).json({ valid: false, tampered: true, message: "Invalid request parameters" });
    return;
  }

  const { id } = params.data;
  const { hash } = query.data;

  const [member] = await db
    .select()
    .from(membersTable)
    .where(eq(membersTable.id, id));

  if (!member) {
    res.status(404).json({ valid: false, tampered: false, message: "Member not found - सदस्य नहीं मिला" });
    return;
  }

  const hashValid = verifyMemberHash(id, member.membershipNumber, hash);

  if (!hashValid) {
    await db.insert(scanEventsTable).values({
      id: randomUUID(),
      memberId: id,
      memberName: member.name,
      ipAddress: req.ip || req.get("x-forwarded-for") || null,
      userAgent: req.get("user-agent") || null,
      valid: false,
    });
    res.status(400).json({ valid: false, tampered: true, message: "QR Code Tampered - QR कोड अमान्य है" });
    return;
  }

  await db.insert(scanEventsTable).values({
    id: randomUUID(),
    memberId: id,
    memberName: member.name,
    ipAddress: req.ip || req.get("x-forwarded-for") || null,
    userAgent: req.get("user-agent") || null,
    valid: member.status === "active",
  });

  const valid = member.status === "active";
  const message = valid
    ? "Valid Member - मान्य सदस्य"
    : "Suspended Member - सदस्य निलंबित";

  res.json({ valid, tampered: false, member, message });
});

router.get("/members/:id", async (req, res): Promise<void> => {
  const params = GetMemberParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Bad request", message: params.error.message });
    return;
  }

  const [member] = await db
    .select()
    .from(membersTable)
    .where(eq(membersTable.id, params.data.id));

  if (!member) {
    res.status(404).json({ error: "Not found", message: "Member not found" });
    return;
  }

  res.json(member);
});

router.put("/members/:id", async (req, res): Promise<void> => {
  const params = UpdateMemberParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Bad request", message: params.error.message });
    return;
  }

  const body = UpdateMemberBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Bad request", message: body.error.message });
    return;
  }

  const existingArr = await db
    .select()
    .from(membersTable)
    .where(eq(membersTable.id, params.data.id));

  if (!existingArr.length) {
    res.status(404).json({ error: "Not found", message: "Member not found" });
    return;
  }

  const existing = existingArr[0]!;
  const membershipNumber = body.data.membershipNumber ?? existing.membershipNumber;
  const newHash = generateMemberHash(params.data.id, membershipNumber);
  const verifyUrl = buildVerifyUrl(getBaseUrl(req), params.data.id, newHash);
  const newQrData = await generateQRDataUrl(verifyUrl);

  const [updated] = await db
    .update(membersTable)
    .set({
      ...body.data,
      hash: newHash,
      qrData: newQrData,
    })
    .where(eq(membersTable.id, params.data.id))
    .returning();

  res.json(updated);
});

router.delete("/members/:id", async (req, res): Promise<void> => {
  const params = DeleteMemberParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Bad request", message: params.error.message });
    return;
  }

  const deleted = await db
    .delete(membersTable)
    .where(eq(membersTable.id, params.data.id))
    .returning();

  if (!deleted.length) {
    res.status(404).json({ error: "Not found", message: "Member not found" });
    return;
  }

  res.json({ success: true, message: "Member deleted successfully" });
});

router.patch("/members/:id/status", async (req, res): Promise<void> => {
  const params = UpdateMemberStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Bad request", message: params.error.message });
    return;
  }

  const body = UpdateMemberStatusBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Bad request", message: body.error.message });
    return;
  }

  const [updated] = await db
    .update(membersTable)
    .set({ status: body.data.status })
    .where(eq(membersTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Not found", message: "Member not found" });
    return;
  }

  res.json(updated);
});

export default router;
