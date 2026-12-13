CREATE TABLE "whiteboardData" (
	"id" serial PRIMARY KEY NOT NULL,
	"projectId" varchar,
	"elements" jsonb,
	"appState" jsonb
);
--> statement-breakpoint
ALTER TABLE "whiteboardData" ADD CONSTRAINT "whiteboardData_projectId_projects_projectId_fk" FOREIGN KEY ("projectId") REFERENCES "public"."projects"("projectId") ON DELETE no action ON UPDATE no action;