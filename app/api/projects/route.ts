import { db, projects } from "@/db";
import { currentUser } from "@clerk/nextjs/server";
import { desc, eq, and } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const user = await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress;

    if (!user || !email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const archived = req.nextUrl.searchParams.get("archived") === "true";
    const projectId = req.nextUrl.searchParams.get("projectId");

    const filters = [
      eq(projects.userEmail, email),
      eq(projects.isArchived, archived),
    ];

    if (projectId) filters.push(eq(projects.projectId, projectId));

    const rows = await db
      .select()
      .from(projects)
      .where(and(...filters))
      .orderBy(desc(projects.createdAt));

    return NextResponse.json(rows);
  } catch (error) {
    console.error("Error listing projects:", error);
    return NextResponse.json(
      { error: "Failed to load projects" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress;

    if (!user || !email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectId, archived } = await req.json();

    if (!projectId || typeof archived !== "boolean") {
      return NextResponse.json(
        { error: "projectId and archived are required" },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(projects)
      .set({ isArchived: archived })
      .where(
        and(eq(projects.projectId, projectId), eq(projects.userEmail, email))
      )
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating project:", error);
    return NextResponse.json(
      { error: "Failed to update project" },
      { status: 500 }
    );
  }
}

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
