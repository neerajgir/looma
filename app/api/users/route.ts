import { db, users } from "@/db";
import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    // 1. Await the asynchronous currentUser() call
    const user = await currentUser();

    // 2. Return 401/404 immediately if there is no authenticated user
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

    // 3. Pass the column first and value second in eq()
    const userData = await db
      .select()
      .from(users)
      .where(eq(users.email, email));

    if (userData.length > 0) {
      return NextResponse.json(userData[0]);
    }

    // 4. Insert new user if not found in database
    const result = await db
      .insert(users)
      .values({
        name: user.fullName ?? "Anonymous",
        email: email,
      })
      .returning();

    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    console.error("Error syncing user:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
