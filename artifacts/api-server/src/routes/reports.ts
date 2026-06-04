import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, goalsTable, reportsTable } from "@workspace/db";
import { GenerateReportBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/reports", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId as string;
  const reports = await db
    .select()
    .from(reportsTable)
    .where(eq(reportsTable.userId, userId))
    .orderBy(reportsTable.date);

  res.json(
    reports.map((r) => ({
      ...r,
      generatedAt: r.generatedAt.toISOString(),
    }))
  );
});

router.post("/reports/generate", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as any).userId as string;
  const parsed = GenerateReportBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { date, notes } = parsed.data;

  const goals = await db.select().from(goalsTable).where(
    and(eq(goalsTable.date, date), eq(goalsTable.userId, userId))
  );
  const totalGoals = goals.length;
  const completedGoals = goals.filter((g) => g.completed).length;
  const completionRate = totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) / 100 : 0;

  const completedTitles = goals.filter((g) => g.completed).map((g) => g.title);
  const pendingTitles = goals.filter((g) => !g.completed).map((g) => g.title);

  let highlights = "";
  if (totalGoals === 0) {
    highlights = `No goals were set for ${date}.`;
  } else if (completedGoals === totalGoals) {
    highlights = `Perfect day! All ${totalGoals} goal${totalGoals > 1 ? "s" : ""} completed: ${completedTitles.join(", ")}.`;
  } else if (completedGoals === 0) {
    highlights = `No goals were completed on ${date}. Goals set: ${goals.map((g) => g.title).join(", ")}.`;
  } else {
    const pct = Math.round(completionRate * 100);
    highlights = `${pct}% completion rate on ${date}. Completed: ${completedTitles.join(", ")}. Pending: ${pendingTitles.join(", ")}.`;
  }

  const [existing] = await db.select().from(reportsTable).where(
    and(eq(reportsTable.date, date), eq(reportsTable.userId, userId))
  );

  let report;
  if (existing) {
    [report] = await db
      .update(reportsTable)
      .set({ totalGoals, completedGoals, completionRate, highlights, notes: notes ?? existing.notes, generatedAt: new Date() })
      .where(and(eq(reportsTable.date, date), eq(reportsTable.userId, userId)))
      .returning();
  } else {
    [report] = await db
      .insert(reportsTable)
      .values({ userId, date, totalGoals, completedGoals, completionRate, highlights, notes: notes ?? null })
      .returning();
  }

  res.json({
    ...report,
    generatedAt: report.generatedAt.toISOString(),
  });
});

export default router;
