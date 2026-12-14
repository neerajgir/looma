import { db, projectDocs } from "@/db";
import { canEdit, getBoardAccess } from "@/lib/board-access";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

const MAX_TITLE_LENGTH = 160;
const MAX_MARKDOWN_LENGTH = 60_000;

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
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [row] = await db
      .select()
      .from(projectDocs)
      .where(eq(projectDocs.projectId, projectId))
      .limit(1);

    return NextResponse.json({
      permission: access.permission,
      doc: row
        ? {
            title: row.title,
            markdown: row.markdown,
            updatedAt: row.updatedAt?.toISOString() ?? null,
          }
        : null,
    });
  } catch (error) {
    console.error("Failed to load board doc:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { projectId, token, title, markdown } = await req.json();

    if (!projectId || typeof markdown !== "string" || !markdown.trim()) {
      return NextResponse.json(
        { error: "projectId and markdown are required." },
        { status: 400 }
      );
    }

    const access = await getBoardAccess(projectId, token);
    if (!access) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!canEdit(access.permission)) {
      return NextResponse.json(
        { error: "This board is view-only." },
        { status: 403 }
      );
    }

    const safeTitle =
      (typeof title === "string" ? title.trim() : "").slice(
        0,
        MAX_TITLE_LENGTH
      ) || "Untitled document";
    const safeMarkdown = markdown.slice(0, MAX_MARKDOWN_LENGTH);

    const [row] = await db
      .insert(projectDocs)
      .values({
        projectId,
        title: safeTitle,
        markdown: safeMarkdown,
      })
      .onConflictDoUpdate({
        target: projectDocs.projectId,
        set: {
          title: safeTitle,
          markdown: safeMarkdown,
          updatedAt: new Date(),
        },
      })
      .returning();

    return NextResponse.json({
      doc: {
        title: row?.title ?? safeTitle,
        markdown: row?.markdown ?? safeMarkdown,
        updatedAt: row?.updatedAt?.toISOString() ?? new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Failed to save board doc:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
