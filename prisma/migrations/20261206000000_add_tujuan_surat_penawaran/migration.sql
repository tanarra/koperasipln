CREATE TABLE "tujuan_surat_penawaran" (
    "id" SERIAL NOT NULL,
    "nama" VARCHAR(200) NOT NULL,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "tujuan_surat_penawaran_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "tujuan_surat_penawaran_nama_key" ON "tujuan_surat_penawaran"("nama");
CREATE UNIQUE INDEX "tujuan_surat_penawaran_satu_default" ON "tujuan_surat_penawaran"("is_default") WHERE "is_default" = true;
ALTER TABLE "surat_penawaran" ADD COLUMN "tujuan_surat" VARCHAR(200);
INSERT INTO "tujuan_surat_penawaran" ("nama", "is_default") VALUES
('PT PLN NUSANTARA POWER UP BANDAR LAMPUNG', true),
('PT PLN INDONESIA POWER UNIT PEMBANGKITAN KAMOJANG', false);
