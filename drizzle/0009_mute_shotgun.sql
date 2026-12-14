CREATE TABLE "projectPresence" (
	"id" serial PRIMARY KEY NOT NULL,
	"projectId" varchar NOT NULL,
	"clientId" varchar NOT NULL,
	"name" varchar NOT NULL,
	"color" varchar NOT NULL,
	"lastSeen" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "projectShares" (
	"id" serial PRIMARY KEY NOT NULL,
	"projectId" varchar NOT NULL,
	"ownerEmail" varchar NOT NULL,
	"token" varchar NOT NULL,
	"permission" varchar DEFAULT 'view' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "projectShares_projectId_unique" UNIQUE("projectId"),
	CONSTRAINT "projectShares_token_unique" UNIQUE("token")
);
--> statement-breakpoint
ALTER TABLE "projectShares" ADD CONSTRAINT "projectShares_projectId_projects_projectId_fk" FOREIGN KEY ("projectId") REFERENCES "public"."projects"("projectId") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "projectPresence_client_unique" ON "projectPresence" USING btree ("projectId","clientId");