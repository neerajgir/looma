import { db, WhiteboardData } from "@/db";
import { canEdit, getBoardAccess } from "@/lib/board-access";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const projectId = req.nextUrl.searchParams.get("projectId");
    const token = req.nextUrl.searchParams.get("token");

    if (!projectId) {
      return NextResponse.json(
        { error: "projectId is required" },
        { status: 400 }
      );
    }

    const access = await getBoardAccess(projectId, token);

    if (!access) {
      return NextResponse.json(
        { error: "You do not have access to this board." },
        { status: 403 }
      );
    }

    const [row] = await db
      .select()
      .from(WhiteboardData)
      .where(eq(WhiteboardData.projectId, projectId))
      .limit(1);

    return NextResponse.json({
      projectId,
      projectName: access.projectName,
      permission: access.permission,
      elements: row?.elements ?? [],
      appState: row?.appState ?? {},
      files: row?.files ?? {},
      updatedAt: row?.updatedAt?.toISOString() ?? null,
    });
  } catch (error) {
    console.error("Failed to load whiteboard data:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { projectId, token, elements, files, appState } = await req.json();

    if (!projectId) {
      return NextResponse.json(
        { error: "Project Info Missing." },
        { status: 400 }
      );
    }

    if (!Array.isArray(elements)) {
      return NextResponse.json(
        { error: "elements must be an array." },
        { status: 400 }
      );
    }

    const access = await getBoardAccess(projectId, token);

    if (!access) {
      return NextResponse.json(
        { error: "You do not have access to this board." },
        { status: 403 }
      );
    }

    if (!canEdit(access.permission)) {
      return NextResponse.json(
        { error: "This board is view-only." },
        { status: 403 }
      );
    }

    const [result] = await db
      .insert(WhiteboardData)
      .values({
        projectId,
        elements,
        appState,
        files,
      })
      .onConflictDoUpdate({
        target: WhiteboardData.projectId,
        set: {
          elements,
          appState,
          files,
          updatedAt: new Date(),
        },
      })
      .returning();

    return NextResponse.json({
      updatedAt: result?.updatedAt?.toISOString() ?? new Date().toISOString(),
      permission: access.permission,
    });
  } catch (error) {
    console.error("Failed to save whiteboard data:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
