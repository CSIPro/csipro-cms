import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_equipo_creativo_integrantes_color" AS ENUM('default', 'pink', 'orange', 'cyan', 'lightPurple', 'red', 'green');
  CREATE TABLE "equipo_creativo_fotos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"imagen_id" integer NOT NULL
  );
  
  CREATE TABLE "equipo_creativo_integrantes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"miembro_id" integer NOT NULL,
  	"puesto" varchar NOT NULL,
  	"foto_id" integer,
  	"color" "enum_equipo_creativo_integrantes_color" DEFAULT 'default',
  	"encuadre_zoom" numeric,
  	"encuadre_x" numeric,
  	"encuadre_y" numeric
  );
  
  CREATE TABLE "equipo_creativo" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "equipo_creativo_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  ALTER TABLE "equipo_creativo_fotos" ADD CONSTRAINT "equipo_creativo_fotos_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "equipo_creativo_fotos" ADD CONSTRAINT "equipo_creativo_fotos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."equipo_creativo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "equipo_creativo_integrantes" ADD CONSTRAINT "equipo_creativo_integrantes_miembro_id_miembros_id_fk" FOREIGN KEY ("miembro_id") REFERENCES "public"."miembros"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "equipo_creativo_integrantes" ADD CONSTRAINT "equipo_creativo_integrantes_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "equipo_creativo_integrantes" ADD CONSTRAINT "equipo_creativo_integrantes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."equipo_creativo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "equipo_creativo_texts" ADD CONSTRAINT "equipo_creativo_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."equipo_creativo"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "equipo_creativo_fotos_order_idx" ON "equipo_creativo_fotos" USING btree ("_order");
  CREATE INDEX "equipo_creativo_fotos_parent_id_idx" ON "equipo_creativo_fotos" USING btree ("_parent_id");
  CREATE INDEX "equipo_creativo_fotos_imagen_idx" ON "equipo_creativo_fotos" USING btree ("imagen_id");
  CREATE INDEX "equipo_creativo_integrantes_order_idx" ON "equipo_creativo_integrantes" USING btree ("_order");
  CREATE INDEX "equipo_creativo_integrantes_parent_id_idx" ON "equipo_creativo_integrantes" USING btree ("_parent_id");
  CREATE INDEX "equipo_creativo_integrantes_miembro_idx" ON "equipo_creativo_integrantes" USING btree ("miembro_id");
  CREATE INDEX "equipo_creativo_integrantes_foto_idx" ON "equipo_creativo_integrantes" USING btree ("foto_id");
  CREATE INDEX "equipo_creativo_texts_order_parent" ON "equipo_creativo_texts" USING btree ("order","parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "equipo_creativo_fotos" CASCADE;
  DROP TABLE "equipo_creativo_integrantes" CASCADE;
  DROP TABLE "equipo_creativo" CASCADE;
  DROP TABLE "equipo_creativo_texts" CASCADE;
  DROP TYPE "public"."enum_equipo_creativo_integrantes_color";`)
}
