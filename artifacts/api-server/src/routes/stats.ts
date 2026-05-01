import { Router, type IRouter } from "express";
import { eq, count, sql } from "drizzle-orm";
import { db, membersTable, scanEventsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/stats/dashboard", async (_req, res): Promise<void> => {
  const [membersStats] = await db
    .select({
      totalMembers: count(),
      activeMembers: sql<number>`COUNT(CASE WHEN ${membersTable.status} = 'active' THEN 1 END)`,
      suspendedMembers: sql<number>`COUNT(CASE WHEN ${membersTable.status} = 'suspended' THEN 1 END)`,
    })
    .from(membersTable);

  const [scansStats] = await db
    .select({
      totalScans: count(),
    })
    .from(scanEventsTable);

  const [todayScansResult] = await db
    .select({
      scansToday: count(),
    })
    .from(scanEventsTable)
    .where(sql`${scanEventsTable.scannedAt}::date = CURRENT_DATE`);

  const recentScans = await db
    .select()
    .from(scanEventsTable)
    .orderBy(sql`${scanEventsTable.scannedAt} DESC`)
    .limit(10);

  res.json({
    totalMembers: membersStats?.totalMembers ?? 0,
    activeMembers: Number(membersStats?.activeMembers ?? 0),
    suspendedMembers: Number(membersStats?.suspendedMembers ?? 0),
    totalScans: scansStats?.totalScans ?? 0,
    scansToday: todayScansResult?.scansToday ?? 0,
    recentScans,
  });
});

export default router;
