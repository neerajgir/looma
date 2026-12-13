ALTER TABLE "whiteboardData" ALTER COLUMN "projectId" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "whiteboardData" ADD CONSTRAINT "whiteboardData_projectId_unique" UNIQUE("projectId");