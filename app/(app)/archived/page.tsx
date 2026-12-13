import ProjectList from "@/components/custom/dashboard/ProjectList";
import React from "react";

export const metadata = {
  title: "Archived boards · Looma",
};

const ArchivedPage = () => {
  return (
    <div className="space-y-2">
      <div>
        <h1 className="text-2xl font-bold">Archived</h1>
        <p className="text-sm text-muted-foreground">
          Restore a board to bring it back to your dashboard.
        </p>
      </div>
      <ProjectList archived />
    </div>
  );
};

export default ArchivedPage;
