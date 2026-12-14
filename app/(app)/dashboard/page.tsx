import ProjectList from "@/components/custom/dashboard/ProjectList";
import WelcomeBanner from "@/components/custom/dashboard/WelcomeBanner";
import React from "react";

const DashboardPage = () => {
  return (
    <div className="space-y-6">
      <WelcomeBanner />
      <ProjectList />
    </div>
  );
};

export default DashboardPage;