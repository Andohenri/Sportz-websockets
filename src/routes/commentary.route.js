import { Router } from "express";
import { db } from "../databases/db.js";
import { commentary } from "../databases/schema.js";
import { desc, eq } from "drizzle-orm";
import {
  createCommentarySchema,
  listCommentaryQuerySchema,
} from "../validations/commentary.validation.js";
import { matchIdParamSchema } from "../validations/match.validation.js";

export const commentaryRouter = Router({ mergeParams: true });
const MAX_LIMIT = 100;

commentaryRouter.get("/", async (req, res) => {
  const parsedParams = matchIdParamSchema.safeParse(req.params);

  if (!parsedParams.success) {
    return res.status(400).json({
      message: "Invalid path parameters.",
      details: parsedParams.error.issues,
    });
  }

  const parsedQuery = listCommentaryQuerySchema.safeParse(req.query);

  if (!parsedQuery.success) {
    return res.status(400).json({
      message: "Invalid query parameters.",
      details: parsedQuery.error.issues,
    });
  }

  const { id } = parsedParams.data;
  const limit = Math.min(parsedQuery.data.limit ?? 100, MAX_LIMIT);

  try {
    const entries = await db
      .select()
      .from(commentary)
      .where(eq(commentary.matchId, id))
      .orderBy(desc(commentary.createdAt))
      .limit(limit);

    return res.status(200).json({ data: entries });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch commentary.",
      details: JSON.stringify(error, null, 2),
    });
  }
});

commentaryRouter.post("/", async (req, res) => {
  const parsedParams = matchIdParamSchema.safeParse(req.params);

  if (!parsedParams.success) {
    return res.status(400).json({
      message: "Invalid path parameters.",
      details: parsedParams.error.issues,
    });
  }

  const parsedBody = createCommentarySchema.safeParse(req.body);

  if (!parsedBody.success) {
    return res.status(400).json({
      message: "Invalid commentary data.",
      details: parsedBody.error.issues,
    });
  }

  const { id } = parsedParams.data;
  const { minute, sequence, ...payload } = parsedBody.data;

  try {
    const [entry] = await db
      .insert(commentary)
      .values({
        matchId: id,
        minute: minute ?? 0,
        sequence: sequence ?? 0,
        ...payload,
      })
      .returning();

    if (!entry) {
      return res.status(500).json({ message: "Failed to create commentary." });
    }

    if (res.app.locals.broadcastCommentary) {
      res.app.locals.broadcastCommentary(entry);
    }

    return res.status(201).json({ data: entry });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create commentary.",
      details: JSON.stringify(error, null, 2),
    });
  }
});
