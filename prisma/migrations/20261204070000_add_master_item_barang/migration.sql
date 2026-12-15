
CREATE TABLE "master_item_barang" (
    "id" BIGSERIAL NOT NULL,
    "nama_item" VARCHAR(255) NOT NULL,
    "nama_normalisasi" VARCHAR(255) NOT NULL,
    "spesifikasi_item" TEXT NOT NULL,
    "jenis_item" VARCHAR(20) NOT NULL,
    "referencePrice" DECIMAL(18,2),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "master_item_barang_pkey" PRIMARY KEY ("id")
);

-- Buat unique index terlebih dahulu
CREATE UNIQUE INDEX "master_item_barang_nama_normalisasi_key"
ON "master_item_barang"("nama_normalisasi");

-- Baru masukkan data
INSERT INTO "master_item_barang" (
    "nama_item", "nama_normalisasi", "spesifikasi_item", "jenis_item", "referencePrice", "updated_at"
)
SELECT DISTINCT ON (lower(btrim("nama_item")))
    btrim("nama_item"),
    lower(btrim("nama_item")),
    "spesifikasi_item",
    "jenis_item",
    "referencePrice",
    CURRENT_TIMESTAMP
FROM "procurement_request_items"
WHERE btrim("nama_item") <> ''
ORDER BY lower(btrim("nama_item")), "updated_at" DESC, "id" DESC
ON CONFLICT ("nama_normalisasi") DO NOTHING;

CREATE INDEX "master_item_barang_nama_item_idx"
ON "master_item_barang"("nama_item");
