import { db, projectShares, projects } from "@/db";
import { currentUser } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";

export type BoardPermission = "owner" | "edit" | "view";

export type BoardAccess = {
  projectId: string;
  projectName: string;
  ownerEmail: string;
  permission: BoardPermission;
};

/**
 * Resolves access to a board for the current session. Owners are matched by
 * email; visitors are matched by a share token. Returns null when neither
 * grants access.
 */
export async function getBoardAccess(
  projectId: string,
  token?: string | null
): Promise<BoardAccess | null> {
  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.projectId, projectId))
    .limit(1);

  if (!project) return null;

  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  if (email && project.userEmail === email) {
    return {
      projectId: project.projectId,
      projectName: project.projectName,
      ownerEmail: project.userEmail,
      permission: "owner",
    };
  }

  if (token) {
    const [share] = await db
      .select()
      .from(projectShares)
      .where(
        and(
          eq(projectShares.token, token),
          eq(projectShares.projectId, projectId)
        )
      )
      .limit(1);

    if (share) {
      return {
        projectId: project.projectId,
        projectName: project.projectName,
        ownerEmail: project.userEmail,
        permission: share.permission === "edit" ? "edit" : "view",
      };
    }
  }

  return null;
}

export function canEdit(permission: BoardPermission) {
  return permission === "owner" || permission === "edit";
}
