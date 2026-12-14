import SharedBoard from "@/components/custom/workspace/SharedBoard";
import { db, projectShares, projects } from "@/db";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import React from "react";

export const dynamic = "force-dynamic";

const SharePage = async ({
  params,
}: {
  params: Promise<{ token: string }>;
}) => {
  const { token } = await params;

  const [share] = await db
    .select({
      projectId: projects.projectId,
      projectName: projects.projectName,
      permission: projectShares.permission,
    })
    .from(projectShares)
    .innerJoin(projects, eq(projectShares.projectId, projects.projectId))
    .where(eq(projectShares.token, token))
    .limit(1);

  if (!share) notFound();

  return (
    <SharedBoard
      projectId={share.projectId}
      projectName={share.projectName}
      token={token}
      permission={share.permission === "edit" ? "edit" : "view"}
    />
  );
};

export default SharePage;
