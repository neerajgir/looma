import { db, users } from "@/db";
import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    const user = await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress;

    if (!user || !email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [row] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        credits: users.credits,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!row) {
      return NextResponse.json({
        name: user.fullName ?? "Anonymous",
        email,
        credits: null,
      });
    }

    return NextResponse.json(row);
  } catch (error) {
    console.error("Error reading user:", error);
    return NextResponse.json(
      { error: "Failed to read user" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    // 1. Await the asynchronous currentUser() call
    const user = await currentUser();

    // 2. Return 401 immediately if there is no authenticated user
    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const email = user.primaryEmailAddress?.emailAddress;
    if (!email) {
      return NextResponse.json(
        { message: "User email not found" },
        { status: 400 }
      );
    }

    // 3. Atomically insert the user, ignoring conflicts from duplicate requests
    const inserted = await db
      .insert(users)
      .values({
        name: user.fullName ?? "Anonymous",
        email: email,
      })
      .onConflictDoNothing({ target: users.email })
      .returning();

    if (inserted.length > 0) {
      return NextResponse.json(inserted[0], { status: 201 });
    }

    // 4. If the user already existed, fetch and return their record
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email));

    if (existingUser.length > 0) {
      return NextResponse.json(existingUser[0], { status: 200 });
    }

    return NextResponse.json(
      { message: "Failed to create or retrieve user" },
      { status: 500 }
    );
  } catch (error: unknown) {
    console.error("Error syncing user:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    return NextResponse.json(
      { message: "Internal server error", detail: errorMessage },
      { status: 500 }
    );
  }
}
