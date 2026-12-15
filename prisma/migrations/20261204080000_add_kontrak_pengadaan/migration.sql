CREATE TABLE "kontrak_pengadaan" (
    "id" BIGSERIAL NOT NULL,
    "permintaan_id" BIGINT NOT NULL,
    "nomor_kontrak" VARCHAR(100) NOT NULL,
    "tanggal_kontrak" DATE NOT NULL,
    "tanggal_penagihan" DATE NOT NULL,
    "dokumen_nama_file" VARCHAR(255),
    "dokumen_nama_file_simpan" VARCHAR(255),
    "dokumen_path" TEXT,
    "dokumen_mime" VARCHAR(150),
    "dokumen_ukuran" BIGINT,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "kontrak_pengadaan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "kontrak_pengadaan_item" (
    "id" BIGSERIAL NOT NULL,
    "kontrak_id" BIGINT NOT NULL,
    "request_item_id" BIGINT NOT NULL,
    "nama_item" VARCHAR(255) NOT NULL,
    "spesifikasi_item" TEXT NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "jenis_item" VARCHAR(20) NOT NULL,
    "harga_negosiasi" DECIMAL(18,2) NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "kontrak_pengadaan_item_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "kontrak_pengadaan_permintaan_id_key"
ON "kontrak_pengadaan"("permintaan_id");

CREATE UNIQUE INDEX "kontrak_pengadaan_dokumen_nama_file_simpan_key"
ON "kontrak_pengadaan"("dokumen_nama_file_simpan");

CREATE UNIQUE INDEX "kontrak_pengadaan_item_request_item_id_key"
ON "kontrak_pengadaan_item"("request_item_id");

CREATE INDEX "kontrak_pengadaan_item_kontrak_id_idx"
ON "kontrak_pengadaan_item"("kontrak_id");

ALTER TABLE "kontrak_pengadaan"
ADD CONSTRAINT "kontrak_pengadaan_permintaan_id_fkey"
FOREIGN KEY ("permintaan_id") REFERENCES "permintaan_pengadaan"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "kontrak_pengadaan_item"
ADD CONSTRAINT "kontrak_pengadaan_item_kontrak_id_fkey"
FOREIGN KEY ("kontrak_id") REFERENCES "kontrak_pengadaan"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
