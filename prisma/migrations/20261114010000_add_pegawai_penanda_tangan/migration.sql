CREATE TABLE "pegawai" (
  "id" SERIAL PRIMARY KEY,
  "nip" VARCHAR(50) NOT NULL UNIQUE,
  "nama" VARCHAR(150) NOT NULL,
  "jabatan" VARCHAR(150) NOT NULL,
  "penanda_tangan" BOOLEAN NOT NULL DEFAULT false
);
CREATE UNIQUE INDEX "pegawai_satu_penanda_tangan" ON "pegawai" ("penanda_tangan") WHERE "penanda_tangan" = true;
ALTER TABLE "surat_penawaran"
  ADD COLUMN "penanda_tangan_nip" VARCHAR(50),
  ADD COLUMN "penanda_tangan_nama" VARCHAR(150),
  ADD COLUMN "penanda_tangan_jabatan" VARCHAR(150);
