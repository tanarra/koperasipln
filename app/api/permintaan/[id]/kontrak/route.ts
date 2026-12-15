import { authorizeApi } from "@/src/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import prisma from "@/src/lib/prisma";

type Context = { params: Promise<{ id: string }> };

function validDate(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value
    ? null
    : date;
}

export async function GET(_request: NextRequest, { params }: Context) {
  const denied = await authorizeApi(false);
  if (denied) return denied;

  try {
    const { id } = await params;
    if (!/^\d+$/.test(id)) {
      return NextResponse.json({ success: false, message: "ID permintaan tidak valid." }, { status: 400 });
    }

    const permintaan = await prisma.permintaan_pengadaan.findUnique({
      where: { id: BigInt(id) },
      include: {
        procurement_request_items: { orderBy: { id: "asc" } },
        kontrak_pengadaan: { include: { items: true } },
      },
    });
    if (!permintaan) {
      return NextResponse.json({ success: false, message: "Data permintaan tidak ditemukan." }, { status: 404 });
    }

    const kontrakItems = new Map(
      (permintaan.kontrak_pengadaan?.items ?? []).map((item) => [item.request_item_id.toString(), item])
    );

    return NextResponse.json({
      success: true,
      data: {
        status: permintaan.status,
        kontrak: permintaan.kontrak_pengadaan ? {
          nomor_kontrak: permintaan.kontrak_pengadaan.nomor_kontrak,
          tanggal_kontrak: permintaan.kontrak_pengadaan.tanggal_kontrak.toISOString().slice(0, 10),
          tanggal_penagihan: permintaan.kontrak_pengadaan.tanggal_penagihan.toISOString().slice(0, 10),
          dokumen_nama_file: permintaan.kontrak_pengadaan.dokumen_nama_file,
          items: permintaan.kontrak_pengadaan.items.map((item) => ({
            id: item.request_item_id.toString(),
            nama_item: item.nama_item,
            spesifikasi_item: item.spesifikasi_item,
            jumlah: item.jumlah,
            jenis_item: item.jenis_item,
            harga_negosiasi: item.harga_negosiasi.toString(),
          })),
        } : null,
        items: permintaan.procurement_request_items.map((item) => ({
          id: item.id.toString(),
          nama_item: item.nama_item,
          spesifikasi_item: item.spesifikasi_item,
          jumlah: item.jumlah_permintaan,
          jenis_item: item.jenis_item,
          harga_negosiasi: kontrakItems.get(item.id.toString())?.harga_negosiasi.toString() ?? "",
        })),
      },
    });
  } catch (error) {
    console.error("Gagal mengambil kontrak pengadaan:", error);
    return NextResponse.json({ success: false, message: "Gagal mengambil data kontrak." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: Context) {
  const denied = await authorizeApi(true);
  if (denied) return denied;

  let uploadedPath = "";
  let previousPath: string | null = null;

  try {
    const { id } = await params;
    if (!/^\d+$/.test(id)) {
      return NextResponse.json({ success: false, message: "ID permintaan tidak valid." }, { status: 400 });
    }

    const form = await request.formData();
    const nomorKontrak = form.get("nomor_kontrak");
    const tanggalKontrak = validDate(form.get("tanggal_kontrak"));
    const tanggalPenagihan = validDate(form.get("tanggal_penagihan"));
    let itemsInput: unknown;
    try { itemsInput = JSON.parse(String(form.get("items") ?? "[]")); }
    catch { itemsInput = null; }

    if (typeof nomorKontrak !== "string" || !nomorKontrak.trim() || !tanggalKontrak || !tanggalPenagihan || !Array.isArray(itemsInput)) {
      return NextResponse.json({ success: false, message: "Lengkapi nomor kontrak, tanggal kontrak, tanggal penagihan, dan harga negosiasi item." }, { status: 400 });
    }

    const fileValue = form.get("dokumen");
    let uploadedFile: { originalName: string; storedName: string; mime: string; size: bigint } | null = null;
    if (fileValue instanceof File && fileValue.size > 0) {
      if (fileValue.size > 20 * 1024 * 1024) {
        return NextResponse.json({ success: false, message: "Ukuran dokumen kontrak maksimal 20 MB." }, { status: 400 });
      }
      const storedName = `${randomUUID()}${path.extname(fileValue.name).slice(0, 12)}`;
      const folder = path.join(process.cwd(), "uploads", "kontrak");
      await mkdir(folder, { recursive: true });
      uploadedPath = path.join(folder, storedName);
      await writeFile(uploadedPath, Buffer.from(await fileValue.arrayBuffer()));
      uploadedFile = {
        originalName: path.basename(fileValue.name).slice(0, 255),
        storedName,
        mime: fileValue.type || "application/octet-stream",
        size: BigInt(fileValue.size),
      };
    }

    const requestId = BigInt(id);
    const result = await prisma.$transaction(async (tx) => {
      const permintaan = await tx.permintaan_pengadaan.findUnique({
        where: { id: requestId },
        include: {
          procurement_request_items: { orderBy: { id: "asc" } },
          surat_penawaran: true,
          kontrak_pengadaan: true,
        },
      });
      if (!permintaan) throw new Error("NOT_FOUND:Data permintaan tidak ditemukan.");
      if (!["Surat Terkirim", "Penawaran Dikirim", "Kontrak Dibuat"].includes(permintaan.status)) {
        throw new Error("INVALID:Kontrak hanya dapat diinput setelah surat penawaran dikirim dan sebelum penawaran disetujui.");
      }
      if (!permintaan.surat_penawaran || !["Surat Terkirim", "Penawaran Dikirim"].includes(permintaan.surat_penawaran.status)) {
        throw new Error("INVALID:Surat penawaran belum berstatus terkirim.");
      }
      if (!permintaan.procurement_request_items.length) {
        throw new Error("INVALID:Permintaan belum memiliki item.");
      }

      const items = itemsInput as Array<{ id?: unknown; harga_negosiasi?: unknown }>;
      if (items.length !== permintaan.procurement_request_items.length) {
        throw new Error("INVALID:Harga negosiasi harus diisi untuk seluruh item permintaan.");
      }
      const itemById = new Map(permintaan.procurement_request_items.map((item) => [item.id.toString(), item]));
      const seen = new Set<string>();
      const contractItems = items.map((entry) => {
        if (typeof entry?.id !== "string" || typeof entry.harga_negosiasi !== "string" ||
            !/^\d+(\.\d{1,2})?$/.test(entry.harga_negosiasi) || Number(entry.harga_negosiasi) <= 0) {
          throw new Error("INVALID:Masukkan harga negosiasi yang valid dan lebih dari nol untuk setiap item.");
        }
        const source = itemById.get(entry.id);
        if (!source || seen.has(entry.id)) throw new Error("INVALID:Daftar item kontrak tidak valid.");
        seen.add(entry.id);
        return {
          request_item_id: source.id,
          nama_item: source.nama_item,
          spesifikasi_item: source.spesifikasi_item,
          jumlah: source.jumlah_permintaan,
          jenis_item: source.jenis_item,
          harga_negosiasi: entry.harga_negosiasi,
        };
      });

      previousPath = permintaan.kontrak_pengadaan?.dokumen_path ?? null;
      await tx.kontrak_pengadaan.upsert({
        where: { permintaan_id: requestId },
        create: {
          permintaan_id: requestId,
          nomor_kontrak: nomorKontrak.trim(),
          tanggal_kontrak: tanggalKontrak,
          tanggal_penagihan: tanggalPenagihan,
          ...(uploadedFile ? {
            dokumen_nama_file: uploadedFile.originalName,
            dokumen_nama_file_simpan: uploadedFile.storedName,
            dokumen_path: path.join("uploads", "kontrak", uploadedFile.storedName),
            dokumen_mime: uploadedFile.mime,
            dokumen_ukuran: uploadedFile.size,
          } : {}),
          items: { create: contractItems },
        },
        update: {
          nomor_kontrak: nomorKontrak.trim(),
          tanggal_kontrak: tanggalKontrak,
          tanggal_penagihan: tanggalPenagihan,
          ...(uploadedFile ? {
            dokumen_nama_file: uploadedFile.originalName,
            dokumen_nama_file_simpan: uploadedFile.storedName,
            dokumen_path: path.join("uploads", "kontrak", uploadedFile.storedName),
            dokumen_mime: uploadedFile.mime,
            dokumen_ukuran: uploadedFile.size,
          } : {}),
          items: { deleteMany: {}, create: contractItems },
        },
      });

      if (permintaan.status !== "Kontrak Dibuat") {
        const update = await tx.permintaan_pengadaan.updateMany({
          where: { id: requestId, status: permintaan.status },
          data: { status: "Kontrak Dibuat" },
        });
        if (update.count !== 1) throw new Error("CONFLICT:Status permintaan berubah. Muat ulang halaman.");
        await tx.procurementStatusHistory.create({ data: { requestId, status: "Kontrak Dibuat" } });
      }

      return { status: "Kontrak Dibuat" };
    });

    if (uploadedPath && previousPath) {
      const oldFile = path.resolve(process.cwd(), previousPath);
      const folder = path.resolve(process.cwd(), "uploads", "kontrak");
      if (oldFile.startsWith(`${folder}${path.sep}`)) await unlink(oldFile).catch(() => {});
    }

    return NextResponse.json({ success: true, message: "Data kontrak berhasil disimpan.", data: result });
  } catch (error) {
    if (uploadedPath) await unlink(uploadedPath).catch(() => {});
    console.error("Gagal menyimpan kontrak pengadaan:", error);
    const message = error instanceof Error ? error.message : "Terjadi kesalahan server.";
    const status = message.startsWith("NOT_FOUND:") ? 404 : message.startsWith("CONFLICT:") ? 409 : message.startsWith("INVALID:") ? 400 : 500;
    return NextResponse.json({ success: false, message: message.replace(/^(NOT_FOUND|CONFLICT|INVALID):/, "") }, { status });
  }
}
