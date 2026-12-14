import ProjectList from "@/components/custom/dashboard/ProjectList";
import React from "react";

export const metadata = {
  title: "Archived boards · Looma",
};

const ArchivedPage = () => {
  return (
    <div className="space-y-4">
      <div className="paper-surface p-5 sm:p-6 deckled">
        <div className="flex items-center gap-2 mb-2">
          <span className="fold-number-lg">📁</span>
          <h1 className="font-serif text-2xl font-medium text-[var(--orizuru-sumi)]">Archived</h1>
        </div>
        <p className="text-sm text-[var(--orizuru-sumi-muted)]">
          Restore a board to bring it back to your dashboard.
        </p>
      </div>
      <ProjectList archived />
    </div>
  );
};

export default ArchivedPage;