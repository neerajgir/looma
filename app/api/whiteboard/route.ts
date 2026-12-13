import { db, WhiteboardData } from "@/db";
import { currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const user = await currentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized User" }, { status: 401 });
    }

    const { projectId, elements, files, appState } = await req.json();

    if (!projectId) {
      return NextResponse.json(
        { error: "Project Info Missing." },
        { status: 400 }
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
          updatedAt: new Date()
        },
      })
      .returning();

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Failed to save whiteboard data:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
