import { and, eq, gt, sql } from "drizzle-orm";
import { db, users } from "@/db";

/** Returns the stored credit balance, or `null` when no user row exists yet. */
export async function getUserCredits(email: string): Promise<number | null> {
  const [row] = await db
    .select({ credits: users.credits })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  return row ? (row.credits ?? 0) : null;
}

/**
 * Atomically spends one credit. Returns the new balance, or `null` when the
 * user has no credits left.
 */
export async function consumeCredit(email: string): Promise<number | null> {
  const [row] = await db
    .update(users)
    .set({ credits: sql`${users.credits} - 1` })
    .where(and(eq(users.email, email), gt(users.credits, 0)))
    .returning({ credits: users.credits });

  return row ? row.credits : null;
}
