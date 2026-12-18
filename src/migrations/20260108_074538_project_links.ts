import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_proyectos_links_type" AS ENUM('demo', 'website', 'application', 'docs', 'repository', 'other');
  CREATE TABLE "proyectos_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"type" "enum_proyectos_links_type" NOT NULL,
  	"url" varchar NOT NULL
  );
  
  ALTER TABLE "proyectos" ADD COLUMN "logo_id" integer;
  ALTER TABLE "proyectos_links" ADD CONSTRAINT "proyectos_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."proyectos"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "proyectos_links_order_idx" ON "proyectos_links" USING btree ("_order");
  CREATE INDEX "proyectos_links_parent_id_idx" ON "proyectos_links" USING btree ("_parent_id");
  ALTER TABLE "proyectos" ADD CONSTRAINT "proyectos_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "proyectos_logo_idx" ON "proyectos" USING btree ("logo_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "proyectos_links" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "proyectos_links" CASCADE;
  ALTER TABLE "proyectos" DROP CONSTRAINT "proyectos_logo_id_media_id_fk";
  
  DROP INDEX "proyectos_logo_idx";
  ALTER TABLE "proyectos" DROP COLUMN "logo_id";
  DROP TYPE "public"."enum_proyectos_links_type";`)
}
