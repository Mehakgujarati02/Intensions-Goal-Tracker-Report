import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, goalsTable } from "@workspace/db";
import {
  ListGoalsQueryParams,
  CreateGoalBody,
  UpdateGoalParams,
  UpdateGoalBody,
  DeleteGoalParams,
  ToggleGoalParams,
  GetDailySummaryQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/goals/summary", async (req, res): Promise<void> => {
  const query = GetDailySummaryQueryParams.safeParse(req.query);
  const date = query.success && query.data.date ? query.data.date : new Date().toISOString().slice(0, 10);

  const goals = await db.select().from(goalsTable).where(eq(goalsTable.date, date));

  const total = goals.length;
  const completed = goals.filter((g) => g.completed).length;
  const pending = total - completed;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) / 100 : 0;

  const categoryMap: Record<string, { total: number; completed: number }> = {};
  for (const goal of goals) {
    if (!categoryMap[goal.category]) {
      categoryMap[goal.category] = { total: 0, completed: 0 };
    }
    categoryMap[goal.category].total++;
    if (goal.completed) categoryMap[goal.category].completed++;
  }

  const byCategory = Object.entries(categoryMap).map(([category, stats]) => ({
    category,
    ...stats,
  }));

  res.json({ date, total, completed, pending, completionRate, byCategory });
});

router.get("/goals/streak", async (_req, res): Promise<void> => {
  const today = new Date();
  const last7Days: { date: string; total: number; completed: number; completionRate: number }[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const goals = await db.select().from(goalsTable).where(eq(goalsTable.date, dateStr));
    const total = goals.length;
    const completed = goals.filter((g) => g.completed).length;
    last7Days.push({
      date: dateStr,
      total,
      completed,
      completionRate: total > 0 ? Math.round((completed / total) * 100) / 100 : 0,
    });
  }

  let currentStreak = 0;
  const checkDate = new Date(today);
  while (true) {
    const dateStr = checkDate.toISOString().slice(0, 10);
    const goals = await db.select().from(goalsTable).where(eq(goalsTable.date, dateStr));
    if (goals.length === 0 || !goals.some((g) => g.completed)) break;
    currentStreak++;
    checkDate.setDate(checkDate.getDate() - 1);
    if (currentStreak > 365) break;
  }

  res.json({ currentStreak, last7Days });
});

router.get("/goals", async (req, res): Promise<void> => {
  const query = ListGoalsQueryParams.safeParse(req.query);
  const date = query.success && query.data.date ? query.data.date : new Date().toISOString().slice(0, 10);

  const goals = await db
    .select()
    .from(goalsTable)
    .where(eq(goalsTable.date, date))
    .orderBy(goalsTable.createdAt);

  res.json(
    goals.map((g) => ({
      ...g,
      completedAt: g.completedAt ? g.completedAt.toISOString() : null,
      createdAt: g.createdAt.toISOString(),
    }))
  );
});

router.post("/goals", async (req, res): Promise<void> => {
  const parsed = CreateGoalBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [goal] = await db
    .insert(goalsTable)
    .values({
      title: parsed.data.title,
      date: parsed.data.date,
      priority: parsed.data.priority ?? "medium",
      category: parsed.data.category ?? "General",
      completed: false,
    })
    .returning();

  res.status(201).json({
    ...goal,
    completedAt: goal.completedAt ? goal.completedAt.toISOString() : null,
    createdAt: goal.createdAt.toISOString(),
  });
});

router.patch("/goals/:id/toggle", async (req, res): Promise<void> => {
  const params = ToggleGoalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(goalsTable)
    .where(eq(goalsTable.id, params.data.id));

  if (!existing) {
    res.status(404).json({ error: "Goal not found" });
    return;
  }

  const newCompleted = !existing.completed;
  const [goal] = await db
    .update(goalsTable)
    .set({
      completed: newCompleted,
      completedAt: newCompleted ? new Date() : null,
    })
    .where(eq(goalsTable.id, params.data.id))
    .returning();

  res.json({
    ...goal,
    completedAt: goal.completedAt ? goal.completedAt.toISOString() : null,
    createdAt: goal.createdAt.toISOString(),
  });
});

router.patch("/goals/:id", async (req, res): Promise<void> => {
  const params = UpdateGoalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateGoalBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Partial<typeof goalsTable.$inferInsert> = {};
  if (parsed.data.title != null) updateData.title = parsed.data.title;
  if (parsed.data.priority != null) updateData.priority = parsed.data.priority;
  if (parsed.data.category != null) updateData.category = parsed.data.category;

  const [goal] = await db
    .update(goalsTable)
    .set(updateData)
    .where(eq(goalsTable.id, params.data.id))
    .returning();

  if (!goal) {
    res.status(404).json({ error: "Goal not found" });
    return;
  }

  res.json({
    ...goal,
    completedAt: goal.completedAt ? goal.completedAt.toISOString() : null,
    createdAt: goal.createdAt.toISOString(),
  });
});

router.delete("/goals/:id", async (req, res): Promise<void> => {
  const params = DeleteGoalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [goal] = await db
    .delete(goalsTable)
    .where(eq(goalsTable.id, params.data.id))
    .returning();

  if (!goal) {
    res.status(404).json({ error: "Goal not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
