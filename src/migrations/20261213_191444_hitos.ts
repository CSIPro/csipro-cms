import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_hitos_tipo" AS ENUM('fundacion', 'generacion', 'logro');
  CREATE TABLE "hitos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"tipo" "enum_hitos_tipo" DEFAULT 'logro' NOT NULL,
  	"fecha" timestamp(3) with time zone NOT NULL,
  	"solo_anio" boolean DEFAULT false,
  	"descripcion" varchar NOT NULL,
  	"imagen_id" integer,
  	"enlace" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "hitos_id" integer;
  ALTER TABLE "hitos" ADD CONSTRAINT "hitos_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "hitos_imagen_idx" ON "hitos" USING btree ("imagen_id");
  CREATE INDEX "hitos_updated_at_idx" ON "hitos" USING btree ("updated_at");
  CREATE INDEX "hitos_created_at_idx" ON "hitos" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_hitos_fk" FOREIGN KEY ("hitos_id") REFERENCES "public"."hitos"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_hitos_id_idx" ON "payload_locked_documents_rels" USING btree ("hitos_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "hitos" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "hitos" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_hitos_fk";
  
  DROP INDEX "payload_locked_documents_rels_hitos_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "hitos_id";
  DROP TYPE "public"."enum_hitos_tipo";`)
}
