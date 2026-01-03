import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "eventos_requisitos" ADD COLUMN "text" varchar NOT NULL;
  ALTER TABLE "eventos_requisitos" ADD COLUMN "link" varchar;
  ALTER TABLE "eventos_requisitos" DROP COLUMN "nombre_requisito";
  ALTER TABLE "eventos_requisitos" DROP COLUMN "detalles";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "eventos_requisitos" ADD COLUMN "nombre_requisito" jsonb NOT NULL;
  ALTER TABLE "eventos_requisitos" ADD COLUMN "detalles" jsonb;
  ALTER TABLE "eventos_requisitos" DROP COLUMN "text";
  ALTER TABLE "eventos_requisitos" DROP COLUMN "link";`)
}
