import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "miembros_trayectoria" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"cargo_id" integer NOT NULL,
  	"fecha_inicio" timestamp(3) with time zone,
  	"fecha_fin" timestamp(3) with time zone
  );
  
  ALTER TABLE "cargos" ADD COLUMN "es_liderazgo" boolean DEFAULT false;
  ALTER TABLE "miembros_trayectoria" ADD CONSTRAINT "miembros_trayectoria_cargo_id_cargos_id_fk" FOREIGN KEY ("cargo_id") REFERENCES "public"."cargos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "miembros_trayectoria" ADD CONSTRAINT "miembros_trayectoria_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."miembros"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "miembros_trayectoria_order_idx" ON "miembros_trayectoria" USING btree ("_order");
  CREATE INDEX "miembros_trayectoria_parent_id_idx" ON "miembros_trayectoria" USING btree ("_parent_id");
  CREATE INDEX "miembros_trayectoria_cargo_idx" ON "miembros_trayectoria" USING btree ("cargo_id");`)

  // One period per member, from their current cargo and membership dates. Dates
  // become day 1 at 12:00 UTC, as the Miembros hook saves them.
  await db.execute(sql`
   INSERT INTO "miembros_trayectoria" ("_order", "_parent_id", "id", "cargo_id", "fecha_inicio", "fecha_fin")
  SELECT
  	1,
  	"id",
  	substr(md5(random()::text || "id"::text), 1, 24),
  	"cargo_id",
  	(date_trunc('month', "fecha_entrada" AT TIME ZONE 'UTC') + interval '12 hours') AT TIME ZONE 'UTC',
  	(date_trunc('month', "fecha_salida" AT TIME ZONE 'UTC') + interval '12 hours') AT TIME ZONE 'UTC'
  FROM "miembros";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "miembros_trayectoria" CASCADE;
  ALTER TABLE "cargos" DROP COLUMN "es_liderazgo";`)
}
