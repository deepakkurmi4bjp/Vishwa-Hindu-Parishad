import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { randomUUID } from "crypto";
import { db, scanEventsTable } from "@workspace/db";
import { ListScansQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/scans", async (req, res): Promise<void> => {
  const parsed = ListScansQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Bad request", message: parsed.error.message });
    return;
  }

  const { memberId, limit } = parsed.data;

  let query = db
    .select()
    .from(scanEventsTable)
    .orderBy(desc(scanEventsTable.scannedAt))
    .$dynamic();

  if (memberId) {
    query = db
      .select()
      .from(scanEventsTable)
      .where(eq(scanEventsTable.memberId, memberId))
      .orderBy(desc(scanEventsTable.scannedAt))
      .$dynamic();
  }

  const scans = await query.limit(limit || 100);
  res.json(scans);
});

export default router;
