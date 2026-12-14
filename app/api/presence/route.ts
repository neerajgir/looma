import { db, projectPresence } from "@/db";
import { getBoardAccess } from "@/lib/board-access";
import { and, eq, gt, lt } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

const ACTIVE_WINDOW_MS = 25_000;
const STALE_WINDOW_MS = 60_000;
const POINTER_WINDOW_MS = 10_000;

function cleanColor(value: unknown) {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)
    ? value
    : "#6366f1";
}

function cleanTool(value: unknown) {
  return value === "laser" ? "laser" : "pointer";
}

function cleanButton(value: unknown) {
  return value === "down" ? "down" : "up";
}

export async function GET(req: NextRequest) {
  const projectId = req.nextUrl.searchParams.get("projectId");
  const token = req.nextUrl.searchParams.get("token");

  if (!projectId) {
    return NextResponse.json({ error: "projectId is required" }, { status: 400 });
  }

  const access = await getBoardAccess(projectId, token);
  if (!access) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const activeSince = new Date(Date.now() - ACTIVE_WINDOW_MS);
  const pointerSince = new Date(Date.now() - POINTER_WINDOW_MS);

  const rows = await db
    .select({
      clientId: projectPresence.clientId,
      name: projectPresence.name,
      color: projectPresence.color,
      pointerX: projectPresence.pointerX,
      pointerY: projectPresence.pointerY,
      pointerTool: projectPresence.pointerTool,
      pointerButton: projectPresence.pointerButton,
      pointerUpdatedAt: projectPresence.pointerUpdatedAt,
    })
    .from(projectPresence)
    .where(
      and(
        eq(projectPresence.projectId, projectId),
        gt(projectPresence.lastSeen, activeSince)
      )
    );

  return NextResponse.json({
    collaborators: rows.map((row) => ({
      clientId: row.clientId,
      name: row.name,
      color: row.color,
      pointer:
        row.pointerUpdatedAt &&
        row.pointerUpdatedAt > pointerSince &&
        row.pointerX !== null &&
        row.pointerY !== null
          ? {
              x: row.pointerX,
              y: row.pointerY,
              tool: cleanTool(row.pointerTool),
              button: cleanButton(row.pointerButton),
            }
          : null,
    })),
  });
}

export async function POST(req: NextRequest) {
  const {
    projectId,
    token,
    clientId,
    name,
    color,
    pointer,
  } = await req.json();

  if (!projectId || !clientId) {
    return NextResponse.json(
      { error: "projectId and clientId are required" },
      { status: 400 }
    );
  }

  const access = await getBoardAccess(projectId, token);
  if (!access) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const safeClientId = String(clientId).slice(0, 64);
  const safeName = String(name ?? "Guest").trim().slice(0, 40) || "Guest";
  const safeColor = cleanColor(color);

  await db
    .delete(projectPresence)
    .where(
      and(
        eq(projectPresence.projectId, projectId),
        lt(projectPresence.lastSeen, new Date(Date.now() - STALE_WINDOW_MS))
      )
    );

  const values: {
    name: string;
    color: string;
    lastSeen: Date;
    pointerX?: number | null;
    pointerY?: number | null;
    pointerTool?: string | null;
    pointerButton?: string | null;
    pointerUpdatedAt?: Date | null;
  } = {
    name: safeName,
    color: safeColor,
    lastSeen: new Date(),
  };

  if (pointer === null) {
    values.pointerX = null;
    values.pointerY = null;
    values.pointerTool = null;
    values.pointerButton = null;
    values.pointerUpdatedAt = null;
  } else if (
    pointer &&
    typeof pointer === "object" &&
    Number.isFinite(pointer.x) &&
    Number.isFinite(pointer.y)
  ) {
    values.pointerX = Number(pointer.x);
    values.pointerY = Number(pointer.y);
    values.pointerTool = cleanTool(pointer.tool);
    values.pointerButton = cleanButton(pointer.button);
    values.pointerUpdatedAt = new Date();
  }

  await db
    .insert(projectPresence)
    .values({
      projectId,
      clientId: safeClientId,
      ...values,
    })
    .onConflictDoUpdate({
      target: [projectPresence.projectId, projectPresence.clientId],
      set: values,
    });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const { projectId, clientId } = await req.json();

  if (!projectId || !clientId) {
    return NextResponse.json(
      { error: "projectId and clientId are required" },
      { status: 400 }
    );
  }

  await db
    .delete(projectPresence)
    .where(
      and(
        eq(projectPresence.projectId, projectId),
        eq(projectPresence.clientId, clientId)
      )
    );

  return NextResponse.json({ ok: true });
}
