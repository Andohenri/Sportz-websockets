import { Router } from "express";
import {
  createMatchSchema,
  listMatchesQuerySchema,
} from "../validations/match.validation.js";
import { db } from "../databases/db.js";
import { match } from "../databases/schema.js";
import { getMatchStatus } from "../utils/match-status.js";
import { desc } from "drizzle-orm";

export const matcheRouter = Router();

const MAX_LIMIT = 100;

matcheRouter.get("/", async (req, res) => {
  const parsed = listMatchesQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    return res.status(400).json({
      message: "Invalid query parameters.",
      details: parsed.error.issues,
    });
  }

  const limit = Math.min(parsed.data.limit ?? 50, MAX_LIMIT);

  try {
    const matches = await db
      .select()
      .from(match)
      .orderBy(desc(match.createdAt))
      .limit(limit);
    console.log(matches);

    return res.status(200).json({ data: matches });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch matches.",
      details: JSON.stringify(error, null, 2),
    });
  }
});

matcheRouter.post("/", async (req, res) => {
  const parsed = createMatchSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      message: "Invalid match data.",
      details: parsed.error.issues,
    });
  }

  const { startTime, endTime, homeScore, awayScore } = parsed.data;

  try {
    const [event] = await db
      .insert(match)
      .values({
        ...parsed.data,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        homeScore: homeScore ?? 0,
        awayScore: awayScore ?? 0,
        status: getMatchStatus(startTime, endTime),
      })
      .returning();

    if (res.locals.broadcastMatchCreated) {
      res.locals.broadcastMatchCreated(event);
    }

    res.status(201).json({ data: event });
    if (!event) {
      return res.status(500).json({ message: "Failed to create match." });
    }
  } catch (error) {
    res.status(500).json({
      message: "Failed to create match.",
      details: JSON.stringify(error, null, 2),
    });
  }

  return res.status(201).json({ message: "Match created." });
});
