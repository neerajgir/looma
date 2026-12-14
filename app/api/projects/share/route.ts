import { db, projectShares, projects } from "@/db";
import { currentUser } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

async function requireOwner(projectId: string) {
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  if (!email) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.projectId, projectId), eq(projects.userEmail, email)))
    .limit(1);

  if (!project) {
    return { error: NextResponse.json({ error: "Project not found" }, { status: 404 }) };
  }

  return { email, project };
}

export async function GET(req: NextRequest) {
  const projectId = req.nextUrl.searchParams.get("projectId");

  if (!projectId) {
    return NextResponse.json({ error: "projectId is required" }, { status: 400 });
  }

  const owner = await requireOwner(projectId);
  if ("error" in owner) return owner.error;

  const [share] = await db
    .select({
      token: projectShares.token,
      permission: projectShares.permission,
    })
    .from(projectShares)
    .where(eq(projectShares.projectId, projectId))
    .limit(1);

  return NextResponse.json({ share: share ?? null });
}

export async function POST(req: NextRequest) {
  const { projectId, permission } = await req.json();

  if (!projectId) {
    return NextResponse.json({ error: "projectId is required" }, { status: 400 });
  }

  if (permission !== "view" && permission !== "edit") {
    return NextResponse.json(
      { error: "permission must be view or edit" },
      { status: 400 }
    );
  }

  const owner = await requireOwner(projectId);
  if ("error" in owner) return owner.error;

  const [existing] = await db
    .select()
    .from(projectShares)
    .where(eq(projectShares.projectId, projectId))
    .limit(1);

  if (existing) {
    const [updated] = await db
      .update(projectShares)
      .set({ permission })
      .where(eq(projectShares.projectId, projectId))
      .returning({ token: projectShares.token, permission: projectShares.permission });

    return NextResponse.json({ share: updated });
  }

  const [created] = await db
    .insert(projectShares)
    .values({
      projectId,
      ownerEmail: owner.email,
      permission,
      token: randomUUID().replace(/-/g, ""),
    })
    .returning({ token: projectShares.token, permission: projectShares.permission });

  return NextResponse.json({ share: created }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const { projectId } = await req.json();

  if (!projectId) {
    return NextResponse.json({ error: "projectId is required" }, { status: 400 });
  }

  const owner = await requireOwner(projectId);
  if ("error" in owner) return owner.error;

  await db
    .delete(projectShares)
    .where(eq(projectShares.projectId, projectId));

  return NextResponse.json({ ok: true });
}
