import { db, projects } from "@/db";
import { currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const user = await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress;

    if (!user || !email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectName, projectId } = await req.json();

    if (!projectId || !projectName) {
      return NextResponse.json(
        { error: "Project Info Missing" },
        { status: 400 }
      );
    }

    const result = await db
      .insert(projects)
      .values({
        projectId,
        projectName,
        userEmail: email,
      })
      .returning();

    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    console.error("Error creating project:", error);
    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 }
    );
  }
}
