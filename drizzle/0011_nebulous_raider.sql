CREATE TABLE "projectDocs" (
	"id" serial PRIMARY KEY NOT NULL,
	"projectId" varchar NOT NULL,
	"title" varchar NOT NULL,
	"markdown" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "projectDocs_projectId_unique" UNIQUE("projectId")
);
--> statement-breakpoint
ALTER TABLE "projectDocs" ADD CONSTRAINT "projectDocs_projectId_projects_projectId_fk" FOREIGN KEY ("projectId") REFERENCES "public"."projects"("projectId") ON DELETE cascade ON UPDATE no action;